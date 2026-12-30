/**
 * Capa da obra. Dois passos, espelhando o que o `brief` faz com a cena:
 *
 *   bookfw capa brief   monta o pacote que vai para o gerador de imagem
 *   bookfw capa         compoe o SVG, e rasteriza se o resvg estiver instalado
 *
 * O SVG e a fonte da verdade. PNG e derivado dele, em medida diferente. Ver
 * ADR-2026-08-31 sobre capa como SVG governado pela obra.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { deflateSync } from 'node:zlib';
import { Erro, acharProjeto, c, canon, capitulos, escrever, hoje, lerConfig, planoDiretor, promessas, rel } from './core.mjs';

/** Secao `## Titulo` do corpo de um artefato, sem o cabecalho. */
export function secao(corpo, nome) {
  const partes = String(corpo || '').split(/^## /m);
  const achada = partes.find((s) => new RegExp(`^${nome}`, 'i').test(s));
  if (!achada) return '';
  return achada.replace(/^.*\n/, '').trim();
}

/**
 * Lexico de conteudo medido pelo `bookfw style`. Aceita o rotulo antigo
 * ("Palavras marcantes") porque style card gerado antes da 0.4.1 continua no
 * disco das obras — e este bloco e lido por regex, entao o rotulo trocado sem
 * o leitor acompanhar esvazia o briefing de capa sem erro nenhum.
 */
function marcantes(raiz) {
  const sc = join(raiz, 'docs/style-card.md');
  if (!existsSync(sc)) return [];
  const m = readFileSync(sc, 'utf8').match(/(?:Lexico da obra|L[eé]xico da obra|Palavras marcantes):\s*([^\n.]+)/i);
  return m ? m[1].split(',').map((x) => x.trim()).filter(Boolean) : [];
}

/** A arte que o autor deixou em capa/. Formato raster que o resvg embute. */
export function arteDe(raiz) {
  const dir = join(raiz, 'capa');
  if (!existsSync(dir)) return null;
  const arq = readdirSync(dir).find((f) => /^arte\.(png|jpe?g|webp)$/i.test(f));
  return arq ? join(dir, arq) : null;
}

/** Onde mora a quarta capa escrita a mao, quando o autor escreve uma. */
export const QUARTA_CAPA = join('docs', 'quarta-capa.md');

/**
 * A quarta capa escrita pelo autor. O arquivo INTEIRO e o texto: sem titulo,
 * sem frontmatter, sem comentario — o que estiver nele vai para a contracapa.
 *
 * Existe porque a alternativa era pior. Ate aqui a contracapa saia dos 900
 * primeiros caracteres da secao Promessa do plano diretor, e no livro real isso
 * compunha certo e dizia a coisa errada: "Este livro promete um suspense em
 * que...". A Promessa e o CONTRATO que o gate cobra da obra; a contracapa e
 * onde o leitor decide comprar. Reescrever a Promessa para vender contaminaria
 * a governanca, entao a contracapa ganhou arquivo proprio.
 *
 * Arquivo so com espaco em branco conta como ausente: capa em branco por um
 * arquivo esquecido vazio e pior que cair na Promessa.
 */
export function quartaCapaDe(raiz) {
  const arq = join(raiz, QUARTA_CAPA);
  if (!existsSync(arq)) return null;
  const texto = readFileSync(arq, 'utf8').trim();
  return texto || null;
}

export function capaBrief(args) {
  const raiz = acharProjeto();
  const cfg = lerConfig(raiz);
  const pd = planoDiretor(raiz);
  if (!pd) throw new Erro('Nenhum plano diretor. A capa sai da obra, e a obra comeca no PD.');

  const proms = promessas(raiz);
  const cn = canon(raiz);
  const lexico = marcantes(raiz);
  const caps = capitulos(raiz);
  const palavras = caps.reduce((a, x) => a + x.palavras, 0);

  // Cada bloco aponta a origem: linha errada no briefing se corrige na fonte,
  // nao no briefing — senao o proximo `capa brief` reescreve o conserto.
  const bloco = (titulo, origem, texto) =>
    `## ${titulo}\n_fonte: ${origem}_\n\n${texto || '(vazio — preencha na fonte)'}\n`;

  const naoVaiTer = secao(pd.corpo, 'Nao vai ter') || secao(pd.corpo, 'Não vai ter');
  const out = [
    `# Briefing de capa — ${cfg.titulo}`,
    `_gerado por \`bookfw capa brief\` em ${hoje()}. Nao edite: regere._\n`,
    `Autor: ${cfg.autor} | genero: ${cfg.genero} | publico: ${cfg.publico || 'a definir'}`,
    `Estado: ${caps.length} capitulos, ${palavras} palavras${cfg.palavras_alvo ? ` de ${cfg.palavras_alvo}` : ''}.\n`,
    bloco('Premissa', rel(raiz, pd.caminho), secao(pd.corpo, 'Premissa')),
    bloco('Tema', rel(raiz, pd.caminho), secao(pd.corpo, 'Tema')),
    bloco('Promessa ao leitor', rel(raiz, pd.caminho), secao(pd.corpo, 'Promessa')),
    bloco('Desfecho — para o designer, nao para a capa', rel(raiz, pd.caminho), secao(pd.corpo, 'Desfecho')),
  ];

  if (proms.length) {
    out.push(bloco('Promessas numeradas', rel(raiz, pd.caminho),
      proms.map((p) => `- ${p.id} — ${p.texto}`).join('\n')));
  }
  if (cn.lugares.length) {
    out.push(bloco('Lugares do canon', 'docs/canon/lugares/',
      cn.lugares.map((l) => `- ${l.nome}${l.fm.tipo ? ` (${l.fm.tipo})` : ''}: ${(l.fm.resumo || '').slice(0, 160)}`).join('\n')));
  }
  if (lexico.length) {
    out.push(bloco('Lexico marcante da obra', 'docs/style-card.md (medido)', lexico.join(', ')));
  }

  // O que NAO pode aparecer vale tanto quanto o que deve: a secao "Nao vai ter"
  // do PD e exatamente o freio que a capa tambem precisa respeitar.
  out.push(bloco('O que a obra deliberadamente NAO faz', rel(raiz, pd.caminho), naoVaiTer));

  out.push(`## Prompt para gerador de imagem
_cole num gerador de imagem; ajuste o estilo, nunca o conteudo_

\`\`\`
Capa de livro. Genero: ${cfg.genero}. Publico: ${cfg.publico || 'adulto'}.
${resumo(secao(pd.corpo, 'Premissa'))}
Tom: ${resumo(secao(pd.corpo, 'Tema'), 200)}
${cn.lugares.length ? `Ambientacao possivel: ${cn.lugares.map((l) => l.nome).join('; ')}.` : ''}
Composicao com espaco livre no terco superior para o titulo e na base para o
nome do autor. Sem texto na imagem — a tipografia entra depois.
${naoVaiTer ? `Evitar: ${resumo(naoVaiTer, 200)}` : ''}
\`\`\`

## O que NAO deve aparecer na arte

- Texto de qualquer tipo. Titulo e autor sao compostos pelo \`bookfw capa\`.
- Rosto reconhecivel de pessoa real, salvo consentimento registrado em DEC.
- Elemento que contradiga o canon ou a secao "Nao vai ter" acima.
- Detalhe que entregue o desfecho.

## Depois

\`\`\`bash
# salve a arte escolhida como capa/arte.png (ou .jpg)
bookfw capa                    # compoe titulo e autor sobre a arte
bookfw capa --tipografica      # sem arte nenhuma, so tipografia
\`\`\`
`);

  const alvo = join(raiz, 'capa', 'briefing.md');
  escrever(alvo, out.join('\n'));
  console.log(`${c.green('briefing de capa gerado')}  ${rel(raiz, alvo)}`);
  const faltando = [
    !secao(pd.corpo, 'Premissa') && 'premissa',
    !naoVaiTer && '"Nao vai ter"',
    !lexico.length && 'lexico medido (rode `bookfw style`)',
    !cn.lugares.length && 'lugares no canon',
  ].filter(Boolean);
  if (faltando.length) console.log(c.dim(`  sem ${faltando.join(', ')} — o briefing sai mais fraco`));
  if (args.json) console.log(JSON.stringify({ arquivo: rel(raiz, alvo), promessas: proms.length, lugares: cn.lugares.length }, null, 2));
}

// ---------------------------------------------------------------------------
// Composicao
// ---------------------------------------------------------------------------

/** Ebook: o padrao de Kindle, Kobo e Google Play. Os outros derivam dele. */
const EBOOK = { largura: 1600, altura: 2560 };
const MINIATURA = { largura: 400, altura: 640 };

/** Impressao: 6x9 polegadas a 300 dpi, sangria de 0.125in, papel branco KDP. */
const DPI = 300;
const TRIM = { largura: 6 * DPI, altura: 9 * DPI };
const SANGRIA = Math.round(0.125 * DPI);
const ESPESSURA_PAGINA = 0.002252 * DPI; // polegada por pagina, papel branco
const PALAVRAS_POR_PAGINA = 250;

/**
 * Capa dura 6x9 do KDP, em polegadas, lida na calculadora de capas da loja em
 * 2026-12-30 com 110 e com 200 paginas: 14,011 e 14,214 de largura, 0,437 e
 * 0,639 de lombada. A diferenca entre as duas e a espessura do papel; os 0,189
 * que sobram sao as placas. `dobra` e o que vira para dentro da placa, e
 * `articulacao` a faixa ao lado da lombada onde nao pode haver texto.
 */
const DURA = { painel: 6.197, altura: 9.236, dobra: 0.591, articulacao: 0.394, placas: 0.189, bordaCodigo: 0.375, min: 75, max: 550 };

/**
 * Paleta por genero. Nao e decoracao: e a primeira leitura que a estante faz da
 * obra, e errar o genero na cor custa o leitor que teria gostado do livro.
 */
const PALETAS = {
  memoria: { fundo: '#1c1a17', texto: '#efe9df', realce: '#c8a86b' },
  suspense: { fundo: '#0f1115', texto: '#e9ecf1', realce: '#8f2d2d' },
  romance: { fundo: '#2a1a22', texto: '#f6ecef', realce: '#c98da5' },
  aventura: { fundo: '#14211f', texto: '#eef3ef', realce: '#c9873f' },
  historia: { fundo: '#1b1814', texto: '#f0e8da', realce: '#9a7b46' },
  tecnico: { fundo: '#101418', texto: '#e6edf3', realce: '#4c8fbd' },
  padrao: { fundo: '#17181b', texto: '#eceae6', realce: '#a08a5e' },
};
/**
 * Casa pelo radical, sem a vogal final: "nao-ficcao tecnica" nao contem
 * "tecnico" e caia no padrao dourado — o livro tecnico saia com a cor errada
 * por uma letra. Mesma armadilha para "memorias", "romances", "historias".
 */
const paletaDe = (genero) => {
  const g = String(genero || '').toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
  const chave = Object.keys(PALETAS).find((k) => k !== 'padrao' && g.includes(k.slice(0, -1)));
  return PALETAS[chave] || PALETAS.padrao;
};

/** Veu escuro sobre a arte, para o titulo ler. Certo para foto; demais para arte escura. */
const ESCURECER_PADRAO = 0.42;

const escapar = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * O texto da quarta capa vem do plano diretor, que e markdown e usa negrito.
 * Sem tirar a marcacao, o asterisco ia impresso: a contracapa de "Os Oito
 * Modelos" saiu com `**o que a transicao quebra no sistema**` literal.
 */
export function semMarcacao(s) {
  return String(s || '')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')   // link e imagem viram o rotulo
    .replace(/(\*\*\*|___)(.+?)\1/g, '$2')
    .replace(/(\*\*|__)(.+?)\1/g, '$2')
    .replace(/(\*|_)(.+?)\1/g, '$2')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '')
    .replace(/^\s{0,3}>\s?/gm, '');
}

/**
 * Quebra por ESTIMATIVA de largura: 0.52 em por glifo numa serifada, media
 * grosseira. Nao e metrica de fonte — o comando declara isso em vez de deixar
 * o autor descobrir com o titulo vazando da capa. Ver residual na ADR.
 */
/**
 * O maior corpo em que o titulo cabe na faixa reservada a ele. Encolher tambem
 * reduz o numero de linhas, entao a busca converge: cada passo cabe mais
 * palavra por linha. O piso existe para nao virar letra miuda — abaixo dele o
 * titulo sai grande demais mesmo, e o comando avisa em vez de disfarcar.
 */
export function ajustarTitulo(titulo, largura, altura, larguraUtil) {
  const MAX_BLOCO = altura * 0.30;
  const PISO = largura * 0.05;
  let corpo = Math.round(largura * 0.115);
  let linhas = quebrar(titulo, corpo, larguraUtil);
  while (linhas.length * corpo * 1.18 > MAX_BLOCO && corpo > PISO) {
    corpo = Math.round(corpo * 0.94);
    linhas = quebrar(titulo, corpo, larguraUtil);
  }
  return { corpo, linhas, apertado: linhas.length * corpo * 1.18 > MAX_BLOCO };
}

export function quebrar(titulo, tamanho, larguraUtil) {
  const porGlifo = tamanho * 0.52;
  const cabem = Math.max(6, Math.floor(larguraUtil / porGlifo));
  const linhas = [];
  let atual = '';
  for (const palavra of String(titulo).split(/[ \t\r\n]+/).filter(Boolean)) {
    const tentativa = atual ? `${atual} ${palavra}` : palavra;
    if (tentativa.length > cabem && atual) { linhas.push(atual); atual = palavra; } else atual = tentativa;
  }
  if (atual) linhas.push(atual);
  return linhas;
}

/**
 * O subtitulo passa pela mesma quebra por estimativa do titulo. Antes ele saia
 * num `<text>` so, com corpo fixo: "o que Maria, José, Pedro, Paulo e outros
 * fizeram quando a vida apertou" vazou das duas bordas do ebook e atravessou a
 * lombada da capa de impressao, com o comando saindo 0 e sem aviso. O corpo
 * cede ate o piso quando o bloco nao cabe no espaco dado ou passa de tres
 * linhas; no piso, o comando avisa em vez de disfarcar.
 */
export const SUBTITULO = { entrelinha: 1.4, maxLinhas: 3 };

export function ajustarSubtitulo(subtitulo, corpoInicial, larguraUtil, espaco, piso) {
  // Palavra unica mais larga que a util nao se quebra: tambem e "nao cabe", e o
  // corpo cede por ela como cede pela altura do bloco.
  const cabe = (linhas, corpo) => linhas.length <= SUBTITULO.maxLinhas
    && linhas.length * corpo * SUBTITULO.entrelinha <= espaco
    && linhas.every((l) => l.length * corpo * 0.52 <= larguraUtil);
  let corpo = corpoInicial;
  let linhas = quebrar(subtitulo, corpo, larguraUtil);
  while (!cabe(linhas, corpo) && corpo > piso) {
    // `corpo - 1` garante o passo: em corpo pequeno, 6% arredonda para zero
    corpo = Math.max(piso, Math.min(corpo - 1, Math.round(corpo * 0.94)));
    linhas = quebrar(subtitulo, corpo, larguraUtil);
  }
  return { corpo, linhas, reduzido: corpo < corpoInicial, apertado: !cabe(linhas, corpo) };
}

/** Paginas estimadas do corte — o mesmo calculo que o `build` ja imprime. */
export function paginasDe(palavras) {
  return Math.max(24, Math.ceil(palavras / PALAVRAS_POR_PAGINA));
}

/** Lombada em pixels a 300 dpi. Papel branco KDP: 0.002252in por pagina. */
export function lombadaDe(paginas) {
  return Math.round(paginas * ESPESSURA_PAGINA);
}

/** Folga entre o texto e cada dobra da lombada: 0,0625 polegada. */
const FOLGA_LOMBADA = 0.0625 * DPI;
/** Abaixo disto a loja nao aceita texto na lombada. */
const PAGINAS_PARA_TEXTO = 79;
/** Canto inferior direito do verso, onde a loja imprime o codigo de barras. */
const CODIGO_DE_BARRAS = { largura: 2 * DPI, altura: 1.2 * DPI, borda: 0.25 * DPI };

/**
 * O titulo na lombada de tamanho conhecido: o maior corpo que deixa a folga dos
 * dois lados, com a linha de base deslocada para o CENTRO DAS LETRAS cair no
 * centro da lombada. Com a linha de base no centro, o titulo ficava encostado
 * numa das dobras. Subida e descida sao as da Georgia; maiuscula acentuada sobe
 * mais. Os 10% cobrem a fonte que substitui a Georgia onde ela nao existe.
 */
export function textoDaLombada(titulo, lombada, paginas) {
  if (paginas < PAGINAS_PARA_TEXTO) return null;
  const subida = /\p{Lu}\p{M}/u.test(String(titulo).normalize('NFD')) ? 0.95 : 0.757;
  const descida = 0.216;
  const corpo = Math.floor(Math.min(
    (lombada - FOLGA_LOMBADA * 2) / ((subida + descida) * 1.1),
    lombada * 0.62,
    (TRIM.altura * 0.9) / (Math.max(1, String(titulo).length) * 0.52),
  ));
  return { corpo, deslocamento: Math.round((corpo * (subida - descida)) / 2) };
}

/** `--paginas`: o numero real, para a capa que vai para a grafica. */
function paginasPedidas(valor) {
  if (valor === undefined) return null;
  const n = Number(valor);
  if (!Number.isInteger(n) || n < 24) throw new Erro(`--paginas deve ser um numero inteiro de paginas, a partir de 24. Veio "${valor}".`);
  return n;
}

/**
 * PDF de uma pagina com a capa inteira como imagem, sem dependencia. A pagina tem
 * a medida exata do papel; a imagem, arredondada para pixel inteiro, passa dela
 * por fracao de pixel e e centralizada, para nao sobrar fio branco na borda.
 */
export function pdfDaCapa({ rgba, largura, altura, paginas, papel = null, titulo = '', autor = '' }) {
  const rgb = Buffer.alloc(largura * altura * 3);
  for (let i = 0, j = 0; j < rgb.length; i += 4, j += 3) {
    rgb[j] = rgba[i]; rgb[j + 1] = rgba[i + 1]; rgb[j + 2] = rgba[i + 2];
  }
  const pt = (pol) => Number((pol * 72).toFixed(3));
  const W = pt(papel ? papel.largura : 12 + 0.25 + (paginas * ESPESSURA_PAGINA) / DPI);
  const H = pt(papel ? papel.altura : 9.25);
  const iw = pt(largura / DPI);
  const ih = pt(altura / DPI);
  const desenho = `q ${iw} 0 0 ${ih} ${((W - iw) / 2).toFixed(3)} ${((H - ih) / 2).toFixed(3)} cm /Im0 Do Q`;
  const imagem = deflateSync(rgb);
  const hex = (s) => `<${Buffer.from(`\ufeff${s}`, 'utf16le').swap16().toString('hex')}>`;
  const objetos = [
    ['<< /Type /Catalog /Pages 2 0 R >>'],
    ['<< /Type /Pages /Kids [3 0 R] /Count 1 >>'],
    [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 5 0 R >> >> /Contents 4 0 R >>`],
    [`<< /Length ${desenho.length} >>\nstream\n`, desenho, '\nendstream'],
    [`<< /Type /XObject /Subtype /Image /Width ${largura} /Height ${altura} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length ${imagem.length} >>\nstream\n`, imagem, '\nendstream'],
    [`<< /Title ${hex(titulo)} /Author ${hex(autor)} >>`],
  ];
  const partes = [Buffer.from('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', 'latin1')];
  let pos = partes[0].length;
  const por = (x) => { const b = Buffer.isBuffer(x) ? x : Buffer.from(x, 'latin1'); partes.push(b); pos += b.length; };
  const inicio = [];
  objetos.forEach((o, i) => { inicio.push(pos); por(`${i + 1} 0 obj\n`); o.forEach(por); por('\nendobj\n'); });
  const xref = pos;
  por(`xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n${inicio.map((x) => `${String(x).padStart(10, '0')} 00000 n \n`).join('')}`);
  por(`trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R /Info 6 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return Buffer.concat(partes);
}

function svgFrente({ largura, altura, cfg, arte, paleta, escurecer = ESCURECER_PADRAO, x = 0 }) {
  const p = [];
  const margem = Math.round(largura * 0.1);
  const util = largura - margem * 2;

  if (arte) {
    // data URI, nunca caminho relativo: SVG com href para capa/arte.png abre na
    // maquina do autor e quebra em qualquer outra, inclusive na da grafica.
    p.push(`<image x="${x}" y="0" width="${largura}" height="${altura}" preserveAspectRatio="xMidYMid slice" href="${arte}"/>`);
    // O veu existe para o titulo ler sobre foto clara. Fixo em 0.42 ele apaga
    // arte que ja nasce escura: numa arte vetorial de linha, a linha sumiu.
    // Quem sabe quanto a arte aguenta e quem olha a capa — dai o `--escurecer`.
    if (escurecer > 0) {
      p.push(`<rect x="${x}" y="0" width="${largura}" height="${altura}" fill="${paleta.fundo}" opacity="${escurecer}"/>`);
    }
  } else {
    p.push(`<rect x="${x}" y="0" width="${largura}" height="${altura}" fill="${paleta.fundo}"/>`);
    p.push(`<rect x="${x + margem}" y="${Math.round(altura * 0.14)}" width="${util}" height="2" fill="${paleta.realce}"/>`);
    p.push(`<rect x="${x + margem}" y="${Math.round(altura * 0.72)}" width="${util}" height="2" fill="${paleta.realce}"/>`);
  }

  // O corpo do titulo era fixo em 11.5% da largura, e o bloco crescia para
  // baixo sem limite: "Os Oito Modelos da Reforma Tributaria" saiu em quatro
  // linhas por cima da arte. Titulo longo e a norma em nao-ficcao, nao a
  // excecao — entao o corpo cede ate o bloco caber na sua faixa.
  const { corpo: corpoTitulo, linhas } = ajustarTitulo(cfg.titulo, largura, altura, util);
  const topo = Math.round(altura * 0.24);
  linhas.forEach((linha, i) => {
    p.push(`<text x="${x + largura / 2}" y="${topo + i * corpoTitulo * 1.18}" font-family="Georgia, 'Times New Roman', serif"`
      + ` font-size="${corpoTitulo}" fill="${paleta.texto}" text-anchor="middle">${escapar(linha)}</text>`);
  });

  let subtitulo = null;
  if (cfg.subtitulo) {
    const corpoInicial = Math.round(corpoTitulo * 0.34);
    const inicio = topo + linhas.length * corpoTitulo * 1.18;
    // Espaco: do fim do titulo ao fio inferior da capa tipografica, a 72% da
    // altura, que separa o bloco do nome do autor. O meio corpo desconta a
    // descida da ultima linha e o respiro de 1.6 corpo antes da primeira.
    const espaco = altura * 0.72 - inicio - corpoInicial * 0.5;
    subtitulo = ajustarSubtitulo(cfg.subtitulo, corpoInicial, util, espaco, Math.round(largura * 0.025));
    const { corpo } = subtitulo;
    subtitulo.linhas.forEach((linha, i) => {
      p.push(`<text x="${x + largura / 2}" y="${inicio + corpo * 1.6 + i * corpo * SUBTITULO.entrelinha}"`
        + ` font-family="Georgia, 'Times New Roman', serif" font-size="${corpo}" fill="${paleta.realce}"`
        + ` text-anchor="middle">${escapar(linha)}</text>`);
    });
  }

  if (cfg.autor && cfg.autor !== 'a definir') {
    const corpo = Math.round(largura * 0.045);
    p.push(`<text x="${x + largura / 2}" y="${Math.round(altura * 0.88)}" font-family="Georgia, 'Times New Roman', serif"`
      + ` font-size="${corpo}" fill="${paleta.texto}" letter-spacing="${corpo * 0.08}"`
      + ` text-anchor="middle">${escapar(cfg.autor.toUpperCase())}</text>`);
  }
  return { svg: p.join('\n  '), subtitulo };
}

/**
 * As linhas da quarta capa, ja quebradas, e quantas nao couberam.
 *
 * Duas coisas aqui eram constante e passaram a ser conta:
 *
 * 1. **O paragrafo sobrevive.** O `quebrar()` divide por `/\s+/`, entao um texto
 *    de cinco paragrafos saia como um bloco so. Cada paragrafo e quebrado
 *    separado, e entre eles vai uma linha vazia — que o desenho pula.
 * 2. **O limite vem da geometria, e nao do 18 que estava escrito aqui.** A
 *    ultima linha de texto tem de ficar acima da faixa do codigo de barras. Com
 *    a medida de hoje isso da 14, e o 18 cortava calado: `resumo(..., 900)`
 *    nunca deixava chegar la, mas texto escrito a mao chega.
 *
 * O fio e o nome do autor ficam abaixo disso de proposito: sao curtos e vivem na
 * margem esquerda, longe do codigo, que e colado na direita.
 */
export function linhasDoVerso(blurb, largura, altura, bordaCodigo = CODIGO_DE_BARRAS.borda) {
  const corpo = Math.round(largura * 0.038);
  const margem = Math.round(largura * 0.12);
  const util = largura - margem * 2;
  const topo = Math.round(altura * 0.3);
  const topoDoCodigo = altura - bordaCodigo - CODIGO_DE_BARRAS.altura;
  const cabem = Math.max(1, Math.floor((topoDoCodigo - topo) / (corpo * 1.6)) + 1);
  const todas = [];
  for (const paragrafo of String(blurb || '').split(/\n{2,}/).map((s) => s.trim()).filter(Boolean)) {
    if (todas.length) todas.push('');
    todas.push(...quebrar(paragrafo, corpo, util));
  }
  return { linhas: todas.slice(0, cabem), cortadas: Math.max(0, todas.length - cabem), corpo, margem, util, topo, cabem };
}

/**
 * Quarta capa: e onde o leitor decide comprar, entao nao pode sair em branco.
 * O texto sai de `docs/quarta-capa.md` quando o autor escreve um, e da promessa
 * ao leitor do plano diretor quando nao — ver `quartaCapaDe`.
 */
function svgVerso({ largura, altura, paleta, blurb, autor, bordaCodigo }) {
  const p = [`<rect x="0" y="0" width="${largura}" height="${altura}" fill="${paleta.fundo}"/>`];
  if (!blurb) return p.join('\n  ');
  const { linhas, corpo, margem, util, topo } = linhasDoVerso(blurb, largura, altura, bordaCodigo);
  linhas.forEach((linha, i) => {
    if (!linha) return;   // linha vazia e respiro entre paragrafos, nao <text> vazio
    p.push(`<text x="${margem}" y="${topo + i * corpo * 1.6}" font-family="Georgia, 'Times New Roman', serif"`
      + ` font-size="${corpo}" fill="${paleta.texto}" opacity="0.92">${escapar(linha)}</text>`);
  });
  p.push(`<rect x="${margem}" y="${topo + linhas.length * corpo * 1.6 + corpo}" width="${Math.round(util * 0.25)}" height="2" fill="${paleta.realce}"/>`);
  if (autor && autor !== 'a definir') {
    p.push(`<text x="${margem}" y="${topo + linhas.length * corpo * 1.6 + corpo * 3.2}" font-family="Georgia, serif"`
      + ` font-size="${corpo}" fill="${paleta.realce}">${escapar(autor)}</text>`);
  }
  return p.join('\n  ');
}

/** A capa dura aberta: dobra, verso, lombada com as placas, frente, dobra. */
export function medidasDaCapaDura(paginas) {
  const lombada = (paginas * ESPESSURA_PAGINA) / DPI + DURA.placas;
  const papel = { largura: DURA.dobra * 2 + DURA.painel * 2 + lombada, altura: DURA.dobra * 2 + DURA.altura };
  const px = (pol) => Math.round(pol * DPI);
  return {
    papel, lombada: px(lombada), dobra: px(DURA.dobra), painel: px(DURA.painel), alturaPainel: px(DURA.altura),
    bordaCodigo: px(DURA.bordaCodigo), largura: Math.ceil(papel.largura * DPI), altura: Math.ceil(papel.altura * DPI),
  };
}

function svgCapaDura({ cfg, paleta, blurb, escurecer, paginas, abre }) {
  const m = medidasDaCapaDura(paginas);
  const xLombada = m.dobra + m.painel;
  const xFrente = xLombada + m.lombada;
  const naLombada = textoDaLombada(cfg.titulo, m.lombada, paginas);
  const frente = svgFrente({ largura: m.painel, altura: m.alturaPainel, cfg, arte: null, paleta, escurecer, x: xFrente });
  const meio = xLombada + m.lombada / 2;
  return { ...m, paginas, naLombada, subtitulo: frente.subtitulo, svg: [
    abre(m.largura, m.altura),
    `  <rect width="${m.largura}" height="${m.altura}" fill="${paleta.fundo}"/>`,
    `  <g transform="translate(0,${m.dobra})">`,
    `  <g transform="translate(${m.dobra},0)">${svgVerso({ largura: m.painel, altura: m.alturaPainel, paleta, blurb, autor: cfg.autor, bordaCodigo: m.bordaCodigo })}</g>`,
    `  ${frente.svg}`,
    naLombada
      ? `  <text x="${meio}" y="${m.alturaPainel / 2 + naLombada.deslocamento}" font-family="Georgia, serif"`
        + ` font-size="${naLombada.corpo}" fill="${paleta.texto}" text-anchor="middle"`
        + ` transform="rotate(90 ${meio} ${m.alturaPainel / 2})">${escapar(cfg.titulo)}</text>`
      : '',
    '  </g>',
    '</svg>',
  ].filter(Boolean).join('\n') };
}

export function svgDaCapa({ formato, cfg, arte, palavras, blurb, escurecer = ESCURECER_PADRAO, paginasReais = null }) {
  const paleta = paletaDe(cfg.genero);
  const abre = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`;

  if (formato === 'capa-dura') return svgCapaDura({ cfg, paleta, blurb, escurecer, paginas: paginasReais, abre });

  if (formato === 'impressao') {
    // Capa espalhada: verso + lombada + frente, com sangria em volta de tudo.
    const paginas = paginasReais || paginasDe(palavras);
    const lombada = lombadaDe(paginas);
    const w = TRIM.largura * 2 + lombada + SANGRIA * 2;
    const h = TRIM.altura + SANGRIA * 2;
    const xFrente = SANGRIA + TRIM.largura + lombada;
    // 0.62 da largura da lombada: a 0.42 o titulo saia com 25px numa lombada de
    // 59, ilegivel na prateleira. O limite e caber na lombada, nao ser discreto.
    // Com paginas reais a capa vai para a grafica: valem a folga e o centro.
    const naLombada = paginasReais
      ? textoDaLombada(cfg.titulo, lombada, paginas)
      : (lombada > 40 ? { corpo: Math.round(lombada * 0.62), deslocamento: 0 } : null);
    const xLombada = SANGRIA + TRIM.largura + lombada / 2;
    const frente = svgFrente({ largura: TRIM.largura, altura: TRIM.altura, cfg, arte, paleta, escurecer, x: xFrente });
    return { paginas, lombada, naLombada, largura: w, altura: h, subtitulo: frente.subtitulo, svg: [
      abre(w, h),
      `  <rect width="${w}" height="${h}" fill="${paleta.fundo}"/>`,
      `  <g transform="translate(0,${SANGRIA})">`,
      `  <g transform="translate(${SANGRIA},0)">${svgVerso({ largura: TRIM.largura, altura: TRIM.altura, paleta, blurb, autor: cfg.autor })}</g>`,
      `  ${frente.svg}`,
      // lombada: so entra texto se houver espaco de sobra para ele ser legivel
      naLombada
        ? `  <text x="${xLombada}" y="${TRIM.altura / 2 + naLombada.deslocamento}" font-family="Georgia, serif"`
          + ` font-size="${naLombada.corpo}" fill="${paleta.texto}" text-anchor="middle"`
          + ` transform="rotate(90 ${xLombada} ${TRIM.altura / 2})">${escapar(cfg.titulo)}</text>`
        : '',
      `  </g>`,
      '</svg>',
    ].filter(Boolean).join('\n') };
  }

  const dim = formato === 'miniatura' ? MINIATURA : EBOOK;
  const frente = svgFrente({ largura: dim.largura, altura: dim.altura, cfg, arte, paleta, escurecer });
  return { largura: dim.largura, altura: dim.altura, subtitulo: frente.subtitulo, svg: [
    abre(dim.largura, dim.altura),
    `  ${frente.svg}`,
    '</svg>',
  ].join('\n') };
}

/**
 * `@resvg/resvg-js` e opcional, no mesmo padrao do `docx`: o SVG e a fonte da
 * verdade e sai sem dependencia nenhuma. A segunda tentativa resolve a partir
 * do projeto do livro — com o CLI linkado, `import()` parte da pasta do bookfw
 * e nao enxerga o `node_modules` da obra.
 */
async function carregarResvg(raiz) {
  const normalizar = (m) => (m && m.Resvg ? m : m?.default);
  try {
    const m = normalizar(await import('@resvg/resvg-js'));
    if (m?.Resvg) return m.Resvg;
  } catch { /* tenta o projeto do livro */ }
  try {
    const req = createRequire(pathToFileURL(join(raiz, 'package.json')));
    const m = normalizar(req('@resvg/resvg-js'));
    if (m?.Resvg) return m.Resvg;
  } catch { /* sem rasterizador: o SVG ja saiu */ }
  return null;
}

const FORMATOS = ['ebook', 'impressao', 'capa-dura', 'miniatura', 'svg'];

/** `destinoPdf` e do `publicar`: o PDF da capa sai junto do miolo. */
export async function capa(args, destinoPdf = null) {
  const raiz = acharProjeto();
  const paginasReais = paginasPedidas(args.paginas);
  const cfg = lerConfig(raiz);
  const caps = capitulos(raiz);
  const palavras = caps.reduce((a, x) => a + x.palavras, 0);

  // `svg` e apelido de "ebook sem rasterizar": o SVG sai em todo formato, e
  // seria estranho ele ser o unico formato que nao tem forma propria.
  const pedidos = [...new Set((args.formato ? String(args.formato).split(',') : ['ebook'])
    .map((x) => x.trim()).map((x) => (x === 'svg' ? 'ebook' : x)))];
  for (const f of pedidos) if (!FORMATOS.includes(f)) throw new Erro(`--formato deve ser um de ${FORMATOS.join(', ')}`);
  const daGrafica = (f) => f === 'impressao' || f === 'capa-dura';
  if (paginasReais && !pedidos.some(daGrafica)) throw new Erro('--paginas so vale com --formato impressao ou capa-dura: e a lombada que depende dela.');
  if (pedidos.includes('capa-dura')) {
    if (!paginasReais) throw new Erro('a capa dura precisa de --paginas N: a medida dela nao se estima.');
    if (paginasReais < DURA.min || paginasReais > DURA.max) throw new Erro(`a capa dura vai de ${DURA.min} a ${DURA.max} paginas. Veio ${paginasReais}.`);
  }
  const soSvg = Boolean(args.formato) && String(args.formato).split(',').every((x) => x.trim() === 'svg');

  // A calibragem do veu e da OBRA, nao da linha de comando: sem lugar para
  // grava-la, os arquivos compostos deixam de ser regeneraveis — quem clonasse
  // o repositorio e rodasse `bookfw capa` receberia os 42% e uma capa errada.
  // Mesmo padrao do `ressalva_verificar` que o docx ja le do livro.yaml.
  const daObra = cfg.capa_escurecer;
  const bruto = args.escurecer ?? (daObra === undefined || daObra === '' ? ESCURECER_PADRAO : daObra);
  const escurecer = Number(bruto);
  if (!Number.isFinite(escurecer) || escurecer < 0 || escurecer > 1) {
    const origem = args.escurecer !== undefined ? 'Veio de --escurecer.' : 'Veio de capa_escurecer no livro.yaml.';
    throw new Erro([
      `"${bruto}" nao serve para escurecer: vai de 0 a 1.`,
      '       0 nao escurece nada; 0.42 e o padrao, calibrado para foto clara.',
      `       ${origem}`,
    ].join('\n'));
  }

  // Sem arte, capa tipografica: o autor com o livro pronto e sem ilustracao nao
  // pode ficar bloqueado. `--tipografica` forca isso mesmo havendo arte.
  const arquivoArte = args.tipografica ? null : arteDe(raiz);
  // A arte teria de continuar pela dobra; cortada no painel, sobraria um fio na
  // borda da placa. Recusar e melhor que imprimir isso.
  if (arquivoArte && pedidos.includes('capa-dura')) throw new Erro('a capa dura so sai tipografica por enquanto. Use --tipografica.');
  let arte = null;
  if (arquivoArte) {
    const ext = arquivoArte.split('.').pop().toLowerCase();
    const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
    arte = `data:${mime};base64,${readFileSync(arquivoArte).toString('base64')}`;
  }

  // A quarta capa sai do arquivo que o autor escreveu; sem ele, da promessa ao
  // leitor do PD; sem PD, sai vazia em vez de inventada — capa que promete o que
  // o livro nao promete e pior que capa lisa.
  //
  // O texto proprio NAO passa pelo `resumo()`: ele devolve o primeiro paragrafo
  // (`split(/\n{2,}/)[0]`), o que e o certo para aparar uma secao de plano
  // diretor e o errado para uma contracapa de cinco paragrafos, que sairia com
  // um. A marcacao continua sendo tirada: o autor escreve markdown.
  const propria = quartaCapaDe(raiz);
  const pd = propria ? null : planoDiretor(raiz);
  const blurb = propria
    ? semMarcacao(propria)
    : (pd ? semMarcacao(resumo(secao(pd.corpo, 'Promessa'), 900) || resumo(secao(pd.corpo, 'Premissa'), 900)) : '');
  const origemBlurb = propria ? QUARTA_CAPA : (blurb ? 'Promessa do plano diretor' : null);

  const base = cfg.slug || 'capa';
  const Resvg = soSvg ? null : await carregarResvg(raiz);
  const gerados = [];
  let avisoLombada = '';
  const subtitulos = [];
  const avisosDaGrafica = [];

  // O SVG sai sempre, em todo formato: e a fonte da verdade, e e a capa de
  // impressao — a que mais precisa de ajuste fino — que antes so tinha PNG.
  for (const formato of pedidos) {
    const r = svgDaCapa({ formato, cfg, arte, palavras, blurb, escurecer, paginasReais });
    if (r.subtitulo) subtitulos.push(r.subtitulo);
    if (daGrafica(formato)) avisoLombada = `${r.paginas} paginas ${paginasReais ? 'informadas, papel branco' : 'estimadas'}, lombada de ${r.lombada}px (${(r.lombada / DPI).toFixed(3)}in)`;
    if (daGrafica(formato) && paginasReais) {
      if (!r.naLombada) avisosDaGrafica.push(`lombada sem titulo: com menos de ${PAGINAS_PARA_TEXTO} paginas nao cabe texto nela`);
      else if (r.naLombada.corpo < (7 / 72) * DPI) avisosDaGrafica.push(`titulo da lombada com ${((r.naLombada.corpo * 72) / DPI).toFixed(1)} pt, pequeno para ler`);
      // Antes havia um `versoInvadeCodigo` que media se o texto entrava na faixa
      // do codigo de barras DEPOIS de um `.slice(0, 18)` — e o slice descartava
      // justamente as linhas que invadiriam, entao o aviso quase nunca saia. Com
      // o limite tirado da geometria, texto nunca chega la: o que sobra e dizer
      // quanto nao coube, com numero.
      const verso = formato === 'capa-dura'
        ? linhasDoVerso(blurb, r.painel, r.alturaPainel, r.bordaCodigo)
        : linhasDoVerso(blurb, TRIM.largura, TRIM.altura);
      if (verso.cortadas) {
        avisosDaGrafica.push(`a quarta capa nao cabe: ${verso.cortadas} linha(s) a mais do que as ${verso.cabem}`
          + ` que cabem antes da area do codigo de barras — encurte ${origemBlurb}`);
      }
    }
    gerados.push(escrever(join(raiz, 'capa', `${base}-${formato}.svg`), r.svg));
    if (!Resvg) continue;
    const imagem = new Resvg(r.svg, { fitTo: { mode: 'width', value: r.largura }, font: { loadSystemFonts: true } })
      .render();
    gerados.push(escrever(join(raiz, 'capa', `${base}-${formato}.png`), imagem.asPng()));
    if (!daGrafica(formato) || !paginasReais) continue;
    const pdf = destinoPdf || join(raiz, 'capa', `${base}-${formato}.pdf`);
    mkdirSync(dirname(pdf), { recursive: true });
    try {
      writeFileSync(pdf, pdfDaCapa({
        rgba: imagem.pixels, largura: imagem.width, altura: imagem.height, paginas: r.paginas, papel: r.papel, titulo: cfg.titulo, autor: cfg.autor,
      }));
    } catch (e) {
      if (['EBUSY', 'EPERM', 'EACCES'].includes(e.code)) throw new Erro(`${rel(raiz, pdf)} esta aberto em outro programa. Feche e rode de novo.`);
      throw e;
    }
    gerados.push(pdf);
  }

  console.log(`${c.green('capa gerada')}  ${gerados.map((g) => rel(raiz, g)).join(', ')}`);
  const origemVeu = args.escurecer !== undefined ? '--escurecer' : (daObra !== undefined && daObra !== '' ? 'livro.yaml' : 'padrao');
  console.log(c.dim(`  ${arquivoArte ? `arte: ${rel(raiz, arquivoArte)} escurecida ${Math.round(escurecer * 100)}% (${origemVeu})` : 'tipografica, sem arte'} | genero ${cfg.genero || 'padrao'}`));
  if (pedidos.some(daGrafica)) {
    console.log(c.dim(`  quarta capa: ${origemBlurb || 'vazia — sem docs/quarta-capa.md e sem plano diretor'}`));
  }
  if (avisoLombada) console.log(c.dim(`  ${avisoLombada}`));
  for (const a of avisosDaGrafica) console.log(`  ${c.yellow('confira')} ${a}`);

  const t = ajustarTitulo(cfg.titulo, EBOOK.largura, EBOOK.altura, EBOOK.largura * 0.8);
  if (t.linhas.length > 1) {
    console.log(c.dim(`  titulo em ${t.linhas.length} linhas`
      + `${t.corpo < EBOOK.largura * 0.115 ? `, corpo reduzido para caber` : ''}`
      + ' — a largura e estimada, nao medida na fonte; confira o SVG'));
  }
  if (t.apertado) {
    console.log(`  ${c.yellow('titulo longo demais')} nem no corpo minimo ele cabe na faixa — encurte o titulo ou ajuste o SVG a mao`);
  }
  // O subtitulo depende do formato (a largura util e o espaco abaixo do titulo
  // mudam), entao o aviso vem do que cada formato de fato compos, e nao de uma
  // simulacao so no ebook como a do titulo.
  const maisLinhas = Math.max(0, ...subtitulos.map((s) => s.linhas.length));
  if (maisLinhas > 1 || subtitulos.some((s) => s.reduzido)) {
    console.log(c.dim(`  subtitulo em ${maisLinhas} linhas`
      + `${subtitulos.some((s) => s.reduzido) ? ', corpo reduzido para caber' : ''}`
      + ' — a largura e estimada, nao medida na fonte; confira o SVG'));
  }
  if (subtitulos.some((s) => s.apertado)) {
    console.log(`  ${c.yellow('subtitulo longo demais')} nem no corpo minimo ele cabe entre o titulo e o fio — encurte o subtitulo ou ajuste o SVG a mao`);
  }
  if (!Resvg && !soSvg) {
    console.log(`  ${c.yellow('sem rasterizador')} o SVG saiu; PNG${paginasReais ? ' e PDF precisam' : ' precisa'} do pacote opcional.`);
    console.log(c.dim('  instale na raiz do projeto do livro:  npm i @resvg/resvg-js'));
  }
  if (!arquivoArte && !args.tipografica) {
    console.log(c.dim('  para usar ilustracao: `bookfw capa brief`, gere a arte e salve em capa/arte.png'));
  }
  return gerados;
}

/**
 * Aparo para caber no prompt. Secao em lista vira itens separados por ponto e
 * virgula, cortando em item inteiro: aparar lista como se fosse paragrafo
 * entregava "Cronologia embaralhada — a ordem e a dos dias, e essa e a forca d…"
 * ao gerador de imagem, que e uma instrucao pela metade.
 */
function resumo(texto, limite = 320) {
  const t = String(texto || '').trim();
  if (!t) return '';
  const itens = t.split('\n').filter((l) => /^\s*[-*]\s+/.test(l)).map((l) => l.replace(/^\s*[-*]\s+/, '').trim());
  if (itens.length) {
    const cabem = [];
    for (const item of itens) {
      if (cabem.join('; ').length + item.length + 2 > limite) break;
      cabem.push(item.replace(/\.$/, ''));
    }
    return (cabem.length ? cabem : [itens[0].slice(0, limite)]).join('; ');
  }
  const primeiro = t.split(/\n{2,}/)[0].replace(/\s+/g, ' ').trim();
  return primeiro.length > limite ? `${primeiro.slice(0, limite - 1).trimEnd()}…` : primeiro;
}
