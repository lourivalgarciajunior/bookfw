/**
 * Núcleo do bookfw: descoberta de projeto, frontmatter, blocos de cena,
 * kanban de capítulos. Zero dependências — só node:fs e node:path.
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, renameSync, statSync } from 'node:fs';
import { join, dirname, basename, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ESTADOS = ['backlog', 'esboco', 'escrita', 'revisao', 'pronto', 'bloqueado', 'abandonado'];
export const ESTADOS_ATIVOS = ['backlog', 'esboco', 'escrita', 'revisao', 'pronto'];

export const ROOT_CLI = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const TEMPLATES = join(ROOT_CLI, 'templates');

export const c = {
  dim: (s) => `\x1b[2m${s}\x1b[0m`,
  b: (s) => `\x1b[1m${s}\x1b[0m`,
  red: (s) => `\x1b[31m${s}\x1b[0m`,
  green: (s) => `\x1b[32m${s}\x1b[0m`,
  yellow: (s) => `\x1b[33m${s}\x1b[0m`,
  cyan: (s) => `\x1b[36m${s}\x1b[0m`,
};

export class Erro extends Error {}

/** Sobe até achar livro.yaml. Todo comando roda na raiz do projeto do livro. */
export function acharProjeto(from = process.cwd()) {
  let dir = resolve(from);
  for (;;) {
    if (existsSync(join(dir, 'livro.yaml'))) return dir;
    const pai = dirname(dir);
    if (pai === dir) throw new Erro('Nenhum projeto bookfw aqui. Rode `bookfw init "Titulo"` primeiro.');
    dir = pai;
  }
}

/** YAML raso — chave: valor, listas inline [a, b] e listas com hífen. */
export function yamlRaso(texto, problemas = []) {
  const campos = {};
  // `pendente` e a chave declarada sem valor, que ainda pode virar lista ou
  // escalar dobrado. `escalar` e a ultima chave que guarda texto e por isso
  // aceita continuacao. So uma das duas vale por vez.
  let pendente = null;
  let escalar = null;
  const linhas = texto.replace(/\r\n/g, '\n').split('\n');
  for (let i = 0; i < linhas.length; i++) {
    const linha = linhas[i];
    if (/^\s*#/.test(linha) || !linha.trim()) continue;

    const item = linha.match(/^\s+-\s+(.*)$/);
    if (item && pendente) { campos[pendente].push(limpa(item[1])); continue; }

    const m = linha.match(/^([A-Za-zÀ-ÿ0-9_-]+):\s*(.*)$/);
    if (m) {
      const valor = m[2].trim();
      if (valor === '') { pendente = m[1]; escalar = null; campos[m[1]] = []; continue; }
      pendente = null;
      if (valor.startsWith('[')) {
        escalar = null;
        campos[m[1]] = valor.replace(/^\[(.*)\]$/s, '$1').split(',').map(limpa).filter(Boolean);
      } else {
        escalar = m[1];
        campos[m[1]] = limpa(valor);
      }
      continue;
    }

    // Linha que nao e chave nem item. Ate 2026-09-08 caia num `continue` mudo:
    // o texto sumia, o gate ficava verde e ninguem era avisado. Como o arquivo
    // e quebrado em 79 colunas e contrato de cena chega a 114, quebrar a linha
    // longa e o movimento natural — e era ele que apagava o dado.
    const solta = linha.trim();
    if (pendente && campos[pendente].length === 0) {
      // Chave declarada vazia seguida de texto: e escalar dobrado, nao lista.
      // So vale enquanto a lista esta vazia — depois do primeiro `- item` a
      // chave ja e lista, e dobrar texto nela apagaria os itens.
      escalar = pendente;
      pendente = null;
      campos[escalar] = limpa(solta);
    } else if (escalar && typeof campos[escalar] === 'string') {
      campos[escalar] = `${campos[escalar]} ${solta}`.trim();
    } else {
      // Sem chave escalar para receber, ou logo depois de uma lista: nao da
      // para adivinhar de quem e o texto. Recusar barulhento custa uma
      // correcao; aceitar em silencio custa a confianca no resto.
      problemas.push({ linha: i + 1, texto: solta });
    }
  }
  return campos;
}
const limpa = (v) => v.trim().replace(/^["'](.*)["']$/s, '$1');

/**
 * Separa frontmatter YAML do corpo do markdown. `linhaCorpo` e a linha do
 * arquivo em que o corpo comeca — e o que permite dizer, la na frente, em que
 * linha do arquivo estava o texto que nao deu para interpretar.
 */
export function frontmatter(raw, problemas = []) {
  const t = raw.replace(/^﻿/, '').replace(/\r\n/g, '\n');
  if (!t.startsWith('---\n')) return { fm: {}, corpo: t, linhaCorpo: 1 };
  const fim = t.indexOf('\n---', 3);
  if (fim === -1) return { fm: {}, corpo: t, linhaCorpo: 1 };
  const dentro = [];
  const fm = yamlRaso(t.slice(4, fim), dentro);
  // O bloco comeca na linha 2: a 1 e o `---` de abertura.
  for (const p of dentro) problemas.push({ ...p, linha: p.linha + 1, onde: 'no frontmatter' });
  return {
    fm,
    corpo: t.slice(fim + 4).replace(/^\n/, ''),
    linhaCorpo: t.slice(0, fim + 4).split('\n').length + 1,
  };
}

export function lerConfig(raiz) {
  return yamlRaso(readFileSync(join(raiz, 'livro.yaml'), 'utf8'));
}

export const slug = (s) =>
  s.normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

export const hoje = () => new Date().toISOString().slice(0, 10);

export function template(nome, subs = {}) {
  let t = readFileSync(join(TEMPLATES, nome), 'utf8');
  for (const [k, v] of Object.entries(subs)) t = t.replaceAll(`{{${k}}}`, v);
  return t;
}

export function escrever(caminho, conteudo) {
  mkdirSync(dirname(caminho), { recursive: true });
  writeFileSync(caminho, conteudo, 'utf8');
  return caminho;
}

export const rel = (raiz, p) => p.replace(raiz, '').replace(/^[\\/]/, '').replace(/\\/g, '/');

/** Todos os capítulos do kanban, com estado, frontmatter, cenas e prosa. */
export function capitulos(raiz) {
  const out = [];
  for (const estado of ESTADOS) {
    const dir = join(raiz, 'capitulos', estado);
    if (!existsSync(dir)) continue;
    for (const arq of readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
      const caminho = join(dir, arq);
      const raw = readFileSync(caminho, 'utf8');
      const problemas = [];
      const { fm, corpo, linhaCorpo } = frontmatter(raw, problemas);
      const doCorpo = [];
      const cenas = cenasDe(corpo, doCorpo);
      // A linha vinha relativa ao corpo; aqui vira linha do arquivo.
      for (const p of doCorpo) problemas.push({ ...p, linha: p.linha + linhaCorpo - 1 });
      out.push({
        arquivo: arq, caminho, estado, fm, corpo, raw, problemas,
        numero: Number(fm.numero ?? (arq.match(/cap-(\d+)/)?.[1] ?? 0)),
        cenas,
        palavras: palavras(prosaDe(corpo)),
      });
    }
  }
  return out.sort((a, b) => a.numero - b.numero);
}

/**
 * Contrato de cena: bloco ```cena com YAML raso. Os campos são os mesmos que
 * um roteiro pede depois — local, tempo, personagens, objetivo, conflito,
 * virada — então a adaptação lê daqui sem reler a prosa.
 */
export function cenasDe(corpo, problemas = []) {
  const blocos = [];
  const re = /```cena\n([\s\S]*?)```/g;
  let m;
  while ((m = re.exec(corpo))) {
    const dentro = [];
    const dados = yamlRaso(m[1], dentro);
    // Linha da cerca de abertura; o conteudo comeca na seguinte.
    const linhaCerca = corpo.slice(0, m.index).split('\n').length;
    for (const p of dentro) problemas.push({ ...p, linha: p.linha + linhaCerca, onde: `na cena ${dados.id || '?'}` });
    blocos.push({ dados, inicio: m.index, fim: m.index + m[0].length });
  }

  // A prosa de uma cena vai do fim do contrato dela ate o contrato seguinte.
  // Cortar no proximo `## ` engolia em silencio tudo que viesse depois de um
  // cabecalho escrito no meio do capitulo: o `status` contava o texto inteiro
  // e o `build` costurava so a primeira metade, sem ninguem ser avisado.
  // Nota de trabalho vai em comentario HTML, que sai daqui e do manuscrito.
  // Dos titulos, saem so os de estrutura (ver TITULO_DE_ESTRUTURA).
  return blocos.map((b, i) => {
    const ate = i + 1 < blocos.length ? blocos[i + 1].inicio : corpo.length;
    const prosa = foraDeCerca(corpo.slice(b.fim, ate), limparProsa).trim();
    return { ...b.dados, prosa, palavras: palavras(prosa) };
  });
}

/**
 * Os titulos que o bookfw reemite, e que por isso saem da prosa: o `# Titulo`
 * do capitulo, refeito a partir do frontmatter, e o `## ` de cada cena, trocado
 * pelo separador na costura. Do `###` para baixo o titulo e do autor e fica.
 * Apagar `#{1,6}` sumia com os subtitulos do manuscrito e do DOCX sem aviso
 * (ADR-2026-11-18-a-prosa-so-perde-os-titulos-que-o-bookfw-reemite).
 */
const TITULO_DE_ESTRUTURA = /^#{1,2} .*$/gm;

/** Nota de trabalho (comentario HTML) e titulo de estrutura saem da prosa. */
const limparProsa = (t) => t.replace(/<!--[\s\S]*?-->/g, '').replace(TITULO_DE_ESTRUTURA, '');

/**
 * A cerca de codigo, com o mesmo reconhecimento do `src/markdown.mjs`: quem
 * costura e quem desenha o DOCX tem de concordar sobre onde o bloco comeca.
 */
const CERCA = /^\s*(?:```|~~~)/;

/**
 * Aplica `fn` so ao texto fora de bloco de codigo cercado. Dentro da cerca nada
 * e titulo nem nota de trabalho: e literal. Limpar o texto inteiro apagava o
 * `# comentario` de um script de shell e entregava o bloco com a linha em
 * branco no manuscrito e no DOCX (REQ-2026-11-23, medido no cap. 4 de uma obra
 * real). Cerca nao fechada vale ate o fim, como no parser do DOCX.
 */
export function foraDeCerca(texto, fn) {
  const saida = [];
  let trecho = [];
  let dentro = false;
  const fechar = () => {
    if (!trecho.length) return;
    const t = trecho.join('\n');
    saida.push(dentro ? t : fn(t));
    trecho = [];
  };
  for (const linha of texto.split('\n')) {
    if (!CERCA.test(linha)) { trecho.push(linha); continue; }
    if (dentro) { trecho.push(linha); fechar(); dentro = false; }
    else { fechar(); dentro = true; trecho.push(linha); }
  }
  fechar();
  return saida.join('\n');
}

/** Prosa = corpo sem os blocos de contrato e sem os cabeçalhos de estrutura. */
export function prosaDe(corpo) {
  return foraDeCerca(corpo.replace(/```cena\n[\s\S]*?```/g, ''), limparProsa);
}

export const palavras = (t) => (t.trim().match(/[\p{L}\p{N}'’-]+/gu) || []).length;

/**
 * Quanto a soma dos alvos de cena pode se afastar do alvo do capitulo.
 * Calibrado nas obras reais em 2026-09-08: obra sa fica em 1,00, com maximo
 * medido de 1,033. Dez por cento e cerca de tres vezes isso — quem distribui
 * cena a mao arredonda em centenas e nunca chega la.
 */
export const FOLGA_ALVO = 0.10;

/**
 * Os dois orcamentos de palavras de um capitulo: o que o autor declarou no
 * frontmatter e o que as cenas dele somam. Quando discordam, a faixa de "fora
 * do alvo" mede contra um numero que o proprio arquivo desmente. Devolve null
 * quando falta declaracao — ausencia nao e divergencia.
 *
 * Mora aqui, e nao no validate, porque o status precisa da mesma conta: duas
 * copias de uma constante de calibragem sao a proxima defasagem silenciosa.
 */
export function divergenciaDeAlvo(cap) {
  const capitulo = Number(cap.fm?.palavras_alvo || 0);
  const cenas = (cap.cenas || []).reduce((a, s) => a + Number(s.palavras_alvo || 0), 0);
  if (!capitulo || !cenas) return null;
  const razao = cenas / capitulo;
  return Math.abs(razao - 1) > FOLGA_ALVO ? { capitulo, cenas, razao } : null;
}

export function moverCapitulo(raiz, nome, destino, opts = {}) {
  if (!ESTADOS.includes(destino)) throw new Erro(`Estado "${destino}" nao existe. Use: ${ESTADOS.join(', ')}`);
  const alvo = capitulos(raiz).find((cap) =>
    cap.arquivo === nome || cap.arquivo === `${nome}.md` || cap.fm.id === nome || String(cap.numero) === String(nome));
  if (!alvo) throw new Erro(`Capitulo "${nome}" nao encontrado.`);

  // Reabrir capitulo fechado e sempre deliberado. Sem esta guarda, apontar o
  // fluxo de escrita para um capitulo pronto o devolve para a bancada em
  // silencio, e texto acabado volta a ser rascunho sem ninguem ter decidido.
  if (alvo.estado === 'pronto' && destino !== 'pronto' && !opts.forcar) {
    throw new Erro(
      `Capitulo ${alvo.arquivo} esta em pronto.\n`
      + `       Reabrir texto fechado e deliberado — repita com --forcar se for isso mesmo.`,
    );
  }
  const novoDir = join(raiz, 'capitulos', destino);
  mkdirSync(novoDir, { recursive: true });
  const novo = join(novoDir, alvo.arquivo);
  const atualizado = alvo.raw.replace(/^(estado:\s*).*$/m, `$1${destino}`);
  writeFileSync(alvo.caminho, atualizado, 'utf8');
  if (novo !== alvo.caminho) renameSync(alvo.caminho, novo);
  return { de: alvo.estado, para: destino, caminho: novo };
}

/** Arquivos de um diretório de artefato (dec/, plano-diretor/, sumario/). */
export function artefatos(raiz, sub) {
  const dir = join(raiz, 'docs', sub);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.md')).sort()
    .map((f) => {
      const caminho = join(dir, f);
      const { fm, corpo } = frontmatter(readFileSync(caminho, 'utf8'));
      return { arquivo: f, caminho, fm, corpo };
    });
}

/** Canon: um arquivo por personagem/lugar, o nome canônico no frontmatter. */
export function canon(raiz) {
  const ler = (sub) => {
    const dir = join(raiz, 'docs', 'canon', sub);
    if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
    return readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => {
      const { fm, corpo } = frontmatter(readFileSync(join(dir, f), 'utf8'));
      return { arquivo: f, nome: fm.nome || basename(f, '.md'), apelidos: [].concat(fm.apelidos || []), fm, corpo };
    });
  };
  return { personagens: ler('personagens'), lugares: ler('lugares') };
}

/**
 * O plano diretor em vigor. Os arquivos sao `PD-<data>-<slug>.md`, entao a
 * ordem alfabetica e a cronologica: o que vale e o ultimo. Pegar o primeiro
 * fazia a obra ser validada contra um PD abandonado — revisar o plano
 * desligava a cobranca das promessas em silencio.
 */
export function planoDiretor(raiz) {
  const todos = artefatos(raiz, 'plano-diretor');
  return todos.length ? todos[todos.length - 1] : null;
}

/**
 * O sumario em vigor. Mesma regra do plano diretor: os arquivos sao
 * `SUM-<data>-<slug>.md`, e o que vale e o ultimo.
 */
export function sumario(raiz) {
  const todos = artefatos(raiz, 'sumario');
  return todos.length ? todos[todos.length - 1] : null;
}

/**
 * Le a tabela do sumario por NOME de coluna, nao por posicao: as obras reais
 * trocam a ultima coluna (Palavras, Fonte) e a leitura posicional quebraria.
 * Devolve uma linha por capitulo planejado.
 */
export function linhasDoSumario(corpo) {
  const celulas = (l) => l.replace(/^\||\|$/g, '').split('|').map((x) => x.trim());
  const separador = (l) => /^\|[\s|:-]*\|?$/.test(l);

  // A tabela e o bloco CONTIGUO de linhas com barra. Varrer o arquivo inteiro
  // atras de linha com barra misturava a tabela de capitulos com as outras do
  // sumario: numa obra real, "a mesma pergunta da pagina 1" virou capitulo 1.
  const todas = corpo.split('\n').map((l) => l.trim());
  const blocos = [];
  let atual = null;
  for (const l of todas) {
    if (l.startsWith('|')) (atual ??= blocos[blocos.push([]) - 1]).push(l);
    else atual = null;
  }

  const bloco = blocos.find((b) => {
    const cab = celulas(b[0]).map((x) => x.toLowerCase());
    return cab.includes('#') && cab.some((x) => /^t[ií]tulo$/.test(x));
  });
  if (!bloco) return { linhas: [], ignoradas: [], temTabela: blocos.length > 0 };

  const cab = celulas(bloco[0]).map((x) => x.toLowerCase());
  const col = (...nomes) => cab.findIndex((x) => nomes.includes(x));
  const iNum = col('#');
  const iTit = col('titulo', 'título');
  const iAto = col('ato');
  const iPal = col('palavras', 'palavras_alvo');

  const linhas = [];
  const ignoradas = [];
  for (const l of bloco.slice(1)) {
    if (separador(l)) continue;
    const cs = celulas(l);
    const bruto = String(cs[iNum] || '').replace(/\*\*/g, '').trim();
    const titulo = String(cs[iTit] || '').replace(/\*\*/g, '').trim();
    // "04–06" nao e capitulo, e um vao ainda por escrever. Virar 406 em
    // silencio seria pior que ignorar: cria um capitulo que ninguem planejou.
    const m = bruto.match(/^0*(\d+)$/);
    if (!m || !titulo) {
      if (bruto || titulo) ignoradas.push({ bruto, titulo, motivo: m ? 'sem titulo' : 'numero nao e um capitulo so' });
      continue;
    }
    linhas.push({
      numero: Number(m[1]),
      titulo,
      ato: iAto >= 0 ? cs[iAto] : '',
      palavras: iPal >= 0 ? String(cs[iPal] || '').replace(/[^0-9]/g, '') : '',
    });
  }
  return { linhas, ignoradas, temTabela: true };
}

/**
 * As Partes da obra, da tabela de Partes do plano diretor.
 *
 * O `ato:` do capitulo diz A QUE Parte ele pertence; o PD diz o NOME dela. As
 * duas coisas existiam e nao se encontravam: obra com quatro Partes declaradas
 * e vinte e tres capitulos com `ato` preenchido saia com zero divisores.
 *
 * ⚠ A TABELA E ACHADA PELO CABECALHO DA PRIMEIRA COLUNA, e nao pela secao.
 * O template de plano diretor ja traz um `## Estrutura` com coluna **Ato** —
 * a estrutura de tres atos da ficcao, cujas celulas sao `1`, `2a`, `2b`, `3`.
 * Procurar por secao fazia o leitor ler "2a" como titulo de Parte e emitir um
 * divisor chamado "Parte II — 2a". Coluna `Parte` e a declaracao de que aquela
 * tabela nomeia Partes; coluna `Ato` nao e.
 *
 * Casamento por algarismo romano no inicio da primeira celula
 * (`I — A natureza do problema` e o ato 1). Sem romano em NENHUMA linha, vale a
 * ordem: a primeira e o ato 1. Duas regras porque a tabela e escrita a mao, e
 * romano e convencao — nao obrigacao.
 *
 * Devolve Map<ato, { romano, titulo }>. Vazio quando nao ha tabela de Partes, e
 * isso nao e erro: obra sem Parte e o caso comum.
 */
/**
 * Romano por CONVERSAO, e nao por tabela. As duas tabelas de antes paravam em
 * dez, e obra com mais de dez Partes perdia o divisor da decima primeira em
 * diante: `| XI — ... |` casava na expressao regular (`x` e `i` estao no
 * conjunto) e morria na busca, com `ato` undefined e a Parte descartada em
 * silencio. Medido em O Casco, 2026-12-07: doze Partes, dez divisores.
 *
 * O conjunto de letras da expressao regular NAO foi alargado para `lcdm`, e a
 * razao esta medida no ML-0A do roadmap: com `[ivx]` o maior romano canonico
 * contiguo e XXXIX, que e mais Parte do que qualquer livro tem, e alargar
 * acrescentaria sete falsos positivos do portugues — LI, MI, CL, DL, ML, LIV e
 * MIX sao todos canonicos, e todos palavra ou unidade.
 */
const ROMANOS = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
  [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
const VALOR = { i: 1, v: 5, x: 10, l: 50, c: 100, d: 500, m: 1000 };

export function romanoDe(n) {
  if (!Number.isInteger(n) || n < 1) return '';
  let resto = n;
  let fora = '';
  for (const [valor, letra] of ROMANOS) while (resto >= valor) { fora += letra; resto -= valor; }
  return fora;
}

/**
 * Devolve o inteiro, ou `undefined` quando o texto nao e romano CANONICO. A
 * conferencia e por ida e volta: `IIII` soma 4, mas o 4 canonico e `IV`, entao
 * nao bate e nao e numero. Sem essa guarda, trocar tabela por conversao faria
 * titulo de Parte comecado por letra romana virar numero — era a tabela que, por
 * acidente, recusava o que nao estava nela.
 */
export function deRomano(s) {
  const texto = String(s || '').toUpperCase();
  if (!texto || /[^IVXLCDM]/.test(texto)) return undefined;
  let total = 0;
  for (let i = 0; i < texto.length; i += 1) {
    const atual = VALOR[texto[i].toLowerCase()];
    const seguinte = VALOR[(texto[i + 1] || '').toLowerCase()] || 0;
    total += atual < seguinte ? -atual : atual;
  }
  return total > 0 && romanoDe(total) === texto ? total : undefined;
}

export function partes(raiz) {
  const fora = new Map();
  const pd = planoDiretor(raiz);
  if (!pd) return fora;

  const celulas = (l) => l.replace(/^\||\|$/g, '').split('|').map((x) => x.trim());
  const separador = (l) => /^\|[\s|:-]*\|?$/.test(l);

  // Blocos contiguos de linha com barra, como em `linhasDoSumario`.
  const blocos = [];
  let atual = null;
  for (const l of pd.corpo.split('\n').map((x) => x.trim())) {
    if (l.startsWith('|')) (atual ??= blocos[blocos.push([]) - 1]).push(l);
    else atual = null;
  }
  const bloco = blocos.find((b) => /^partes?$/i.test(celulas(b[0])[0].replace(/\*\*/g, '').trim()));
  if (!bloco) return fora;

  const lidas = bloco.slice(1).filter((l) => !separador(l)).map((l) => {
    const primeira = celulas(l)[0].replace(/\*\*/g, '').trim();
    const m = primeira.match(/^([ivx]+)\b\s*[—–-]?\s*(.*)$/i);
    // Nao canonico nao parte a celula: `| IIII — algo |` fica com "IIII — algo"
    // de titulo inteiro, e nao com romano "IIII" e titulo "algo". Antes, quem
    // nao estava na tabela saia com `ato` undefined mas com a celula partida, e
    // a regra da ordem nomeava a Parte com meia celula.
    const ato = m ? deRomano(m[1]) : undefined;
    return {
      ato,
      romano: ato ? m[1].toUpperCase() : '',
      titulo: (ato ? m[2] : primeira).trim(),
    };
    // Linha sem titulo e linha de gabarito ainda por preencher: nao vira Parte.
  }).filter((x) => x.titulo && !/^[\d\s]*$/.test(x.titulo));

  const comRomano = lidas.some((x) => x.ato);
  lidas.forEach((x, i) => {
    const ato = comRomano ? x.ato : i + 1;
    if (!ato) return;
    fora.set(ato, { romano: x.romano || romanoDe(ato) || String(ato), titulo: x.titulo });
  });
  return fora;
}

/** Promessas do PD: linhas `- P1 — texto` na seção Promessas. */
export function promessas(raiz) {
  const pd = planoDiretor(raiz);
  if (!pd) return [];
  const sec = pd.corpo.split(/^## /m).find((s) => /^Promessas/i.test(s)) || '';
  // Exemplo dentro de bloco cercado nao e promessa; crase no meio do texto e.
  // Descartar a linha inteira por causa de uma crase apagava promessa de
  // verdade do gate, e o livro fechava com fio solto dando OK.
  return [...sec.replace(/^```[\s\S]*?^```/gm, '').matchAll(/^-[ \t]*(P\d+)[ \t]*[—–-][ \t]*(\S.*)$/gm)]
    .map((m) => ({ id: m[1], texto: m[2].trim() }));
}

/**
 * Fragmentos da obra: documento sem narrador que entra ENTRE capitulos —
 * relatorio, log, memorando, transcricao. Um arquivo por fragmento, em
 * `docs/fragmentos/`, com `id` e `depois_do_capitulo` no frontmatter.
 *
 * Nao e capitulo e nao e cena, por decisao registrada em
 * ADR-2026-09-20-fragmento-e-um-artefato-da-obra. Como capitulo, um documento
 * de 300 palavras renumeraria a obra e entraria no `wip_limit`; como cena, o
 * gate cobraria dele objetivo, conflito e virada, que um memorando de 1988 nao
 * tem — e preencher esses campos seria escrever mentira no contrato para calar
 * o gate.
 *
 * Arquivo sem NENHUMA das duas chaves nao e fragmento: e o LEIAME do
 * diretorio, ou uma nota de trabalho. Arquivo com uma so e fragmento
 * incompleto, e quem reclama e o `validate` — aqui ele entra com o campo nulo,
 * porque engolir o arquivo em silencio e como a obra que motivou isto perdeu
 * doze documentos no DOCX sem um aviso.
 *
 * Ordem: por capitulo e, no empate, por `id`. Dois fragmentos depois do mesmo
 * capitulo sao legitimos; o que nao pode e a ordem depender da varredura do
 * diretorio.
 */
export function fragmentos(raiz) {
  const dir = join(raiz, 'docs', 'fragmentos');
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  const out = [];
  for (const arq of readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
    const caminho = join(dir, arq);
    const problemas = [];
    const { fm, corpo, linhaCorpo } = frontmatter(readFileSync(caminho, 'utf8'), problemas);
    if (fm.id === undefined && fm.depois_do_capitulo === undefined) continue;

    // Posicao so vale como numero. "depois do capitulo 4" e texto bonito que
    // obrigaria a interpretar portugues; fica nulo e o gate cobra.
    const bruto = String(fm.depois_do_capitulo ?? '').trim();
    const depois = /^\d+$/.test(bruto) ? Number(bruto) : null;

    // O titulo e o que vem depois do travessao no primeiro `# ...` do corpo —
    // `# F01 — Boletim trimestral` vira "Boletim trimestral". Sem cabecalho,
    // cai para o `tipo` e depois para o `id`: o fragmento sai no manuscrito de
    // qualquer jeito, porque sumir e o unico desfecho inaceitavel.
    const m = corpo.match(/^#[ \t]+(.+)$/m);
    const cabecalho = m ? m[1].trim() : '';
    const partido = cabecalho.split(/\s[—–-]\s/);
    const titulo = (partido.length > 1 ? partido.slice(1).join(' — ') : cabecalho).trim()
      || String(fm.tipo || '').trim() || String(fm.id || arq);

    // Regua horizontal na borda do corpo e decoracao do arquivo, nao do livro:
    // o separador de fragmento quem poe e o `build`, e quem poe duas vezes
    // entrega ao leitor duas linhas seguidas sem nada entre elas.
    const texto = (m ? corpo.slice(corpo.indexOf(m[0]) + m[0].length) : corpo)
      .replace(/<!--[\s\S]*?-->/g, '')
      .trim()
      .replace(/^(?:-{3,}|\*{3,}|_{3,})\s*\n/, '')
      .replace(/\n\s*(?:-{3,}|\*{3,}|_{3,})\s*$/, '')
      .trim();

    out.push({
      arquivo: arq,
      caminho,
      fm,
      linhaCorpo,
      problemas,
      id: String(fm.id ?? '').trim(),
      depois,
      brutoDepois: bruto,
      tipo: String(fm.tipo ?? '').trim(),
      titulo,
      corpo: texto,
      promessas: [].concat(fm.promessas || []),
      paga: [].concat(fm.paga || []),
      palavras: palavras(texto),
    });
  }
  return out.sort((a, b) => (a.depois ?? Infinity) - (b.depois ?? Infinity) || a.id.localeCompare(b.id) || a.arquivo.localeCompare(b.arquivo));
}
