/**
 * `bookfw publicar` e as opcoes de publicacao da `capa`. Arquivo separado do
 * smoke para os dois poderem rodar ao mesmo tempo.
 *
 *   node test/publicar.mjs
 */
import { mkdtempSync, rmSync, writeFileSync, readFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { deflateSync } from 'node:zlib';
import { paginasDoPdf } from '../src/pdf.mjs';
import { medidasDaCapaDura, linhasDoVerso, quartaCapaDe, textoDaLombada } from '../src/capa.mjs';

const CLI = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'bin', 'bookfw.mjs');
const base = mkdtempSync(join(tmpdir(), 'bookfw-pub-'));
let falhas = 0;
const ok = (nome, cond) => {
  console.log(`  ${cond ? 'ok  ' : 'FALHA'} ${nome}`);
  if (!cond) falhas++;
};

const tentar = (nome) => { try { return createRequire(import.meta.url)(nome); } catch { return null; } };
const temDocx = tentar('docx');
const Zip = temDocx ? createRequire(createRequire(import.meta.url).resolve('docx'))('jszip') : null;
const temResvg = tentar('@resvg/resvg-js');

/** Obra de tres capitulos prontos, com Partes, revisao, sumario e indice ligados. */
function obra(titulo) {
  const dir = mkdtempSync(join(base, 'obra-'));
  const rodar = (...args) => {
    const r = spawnSync(process.execPath, [CLI, ...args], { cwd: dir, encoding: 'utf8' });
    return { saida: (r.stdout || '') + (r.stderr || ''), codigo: r.status ?? 1 };
  };
  rodar('init', titulo);
  rodar('pd');
  const yaml = join(dir, 'livro.yaml');
  writeFileSync(yaml, readFileSync(yaml, 'utf8').replace(/^autor:.*$/m, 'autor: Autora Teste')
    + '\nsumario: sim\nindice: personagens\n', 'utf8');
  const pd = join(dir, 'docs', 'plano-diretor');
  const arqPd = join(pd, readdirSync(pd)[0]);
  writeFileSync(arqPd, `${readFileSync(arqPd, 'utf8')}\n## Partes\n\n| Parte | Capitulos | Funcao |\n|---|---|---|\n| I — O comeco | 01-03 | abre |\n`, 'utf8');
  const prontos = join(dir, 'capitulos', 'pronto');
  mkdirSync(prontos, { recursive: true });
  const capitulo = (n, nome, extra = '', estado = 'pronto') => {
    const pasta = join(dir, 'capitulos', estado);
    mkdirSync(pasta, { recursive: true });
    const arq = join(pasta, `cap-0${n}-x.md`);
    writeFileSync(arq, `---\nid: cap-0${n}\nnumero: ${n}\ntitulo: ${nome}\nato: 1\n${extra}---\n\n# ${nome}\n\n\`\`\`cena\nid: ${n}.1\nlocal: Sala\npersonagens: []\nobjetivo: a\nconflito: b\nvirada: c\nsaida: d\n\`\`\`\n\nProsa do capitulo ${n}.\n`, 'utf8');
    return arq;
  };
  capitulo(1, 'Primeiro');
  capitulo(2, 'Segundo');
  capitulo(3, 'Terceiro');
  rodar('revisao', 'NOTA-DE-REVISAO');
  const pub = join(dir, 'manuscrito', 'publicacao');
  return { dir, rodar, yaml, capitulo, pub, arq: (n) => join(pub, `${titulo} — ${n}`), tem: () => (existsSync(pub) ? readdirSync(pub) : []) };
}

const abrir = async (caminho) => {
  const z = await Zip.loadAsync(readFileSync(caminho));
  const partes = {};
  for (const n of Object.keys(z.files)) partes[n] = await z.file(n)?.async('string');
  return partes;
};

/** Um PDF com `n` paginas; com `objstm`, os objetos ficam em fluxo comprimido. */
const pdfDe = (n, objstm) => {
  const objs = `<< /Type /Pages /Count ${n} >> ${'<< /Type /Page /Parent 2 0 R >> '.repeat(n)}`;
  if (!objstm) return Buffer.from(`%PDF-1.4\n2 0 obj\n${objs}\nendobj\n`, 'latin1');
  const z = deflateSync(Buffer.from(objs, 'latin1'));
  return Buffer.concat([Buffer.from(`%PDF-1.5\n9 0 obj\n<< /Type /ObjStm /Filter /FlateDecode /Length ${z.length} >>\nstream\r\n`, 'latin1'), z, Buffer.from('\r\nendstream\nendobj\n', 'latin1')]);
};
const conversor = join(base, 'conversor.mjs');
writeFileSync(conversor, `import { writeFileSync } from 'node:fs';\nwriteFileSync(process.argv[3], Buffer.from('${pdfDe(200, true).toString('base64')}', 'base64'));\n`, 'utf8');
const lixo = join(base, 'lixo.mjs');
writeFileSync(lixo, "import { writeFileSync } from 'node:fs';\nwriteFileSync(process.argv[3], 'nada');\n", 'utf8');

console.log(`publicar em ${base}`);

// ------------------------------------------------------ contagem de paginas
{
  const p = join(base, 'x.pdf');
  writeFileSync(p, pdfDe(7, false));
  ok('conta paginas em PDF de objetos soltos, sem contar /Pages', paginasDoPdf(p) === 7);
  writeFileSync(p, pdfDe(110, true));
  ok('conta paginas dentro de fluxo comprimido', paginasDoPdf(p) === 110);
  writeFileSync(p, '%PDF-1.4\nnada');
  ok('PDF sem pagina devolve zero, e nao um palpite', paginasDoPdf(p) === 0);
}

// ----------------------------------------------------------------- lombada
{
  const folga = 0.0625 * 300;
  const casos = [['Ninguém nasce santo', 74, 110], ['Ágape', 74, 110], ['Obra', 200, 296], ['Um titulo bem comprido '.repeat(6), 200, 296]];
  ok('o titulo deixa a folga dos dois lados e fica no centro', casos.every(([t, l, n]) => {
    const { corpo, deslocamento } = textoDaLombada(t, l, n);
    const sobe = t === 'Ágape' ? 0.95 : 0.757;
    const topo = l / 2 + deslocamento - corpo * sobe;
    const pe = l - (l / 2 + deslocamento + corpo * 0.216);
    return topo >= folga && pe >= folga && Math.abs(topo - pe) <= 1.5;
  }));
  ok('titulo comprido cede para caber na altura', textoDaLombada('x'.repeat(140), 200, 296).corpo * 140 * 0.52 <= 2700 * 0.9);
  ok('com 78 paginas nao ha texto na lombada, e com 79 ha', textoDaLombada('Obra', 53, 78) === null && textoDaLombada('Obra', 53, 79) !== null);
}

// ------------------------------------------------------------ quarta capa
{
  const T = { largura: 6 * 300, altura: 9 * 300 };
  const longo = linhasDoVerso('palavra '.repeat(200), T.largura, T.altura);
  const curto = linhasDoVerso('Uma frase curta.', T.largura, T.altura);
  ok('texto longo na quarta capa e acusado, e curto nao', longo.cortadas > 0 && curto.cortadas === 0);
  ok('o que cabe vem da geometria, e nao do 18 que estava escrito', longo.cabem === 14 && longo.linhas.length === 14);
  ok('a ultima linha fica ACIMA da area do codigo de barras',
    curto.topo + (longo.cabem - 1) * curto.corpo * 1.6 <= T.altura - 0.25 * 300 - 1.2 * 300);

  const doisParagrafos = linhasDoVerso('Primeiro.\n\nSegundo.', T.largura, T.altura);
  ok('paragrafo sobrevive, com uma linha vazia entre os dois',
    doisParagrafos.linhas.length === 3 && doisParagrafos.linhas[1] === '');
  ok('uma linha so nao ganha respiro na frente', curto.linhas[0] !== '');

  const dir = mkdtempSync(join(tmpdir(), 'bookfw-qc-'));
  mkdirSync(join(dir, 'docs'), { recursive: true });
  ok('sem o arquivo, nao ha quarta capa propria', quartaCapaDe(dir) === null);
  writeFileSync(join(dir, 'docs', 'quarta-capa.md'), '   \n\n  \t \n');
  ok('arquivo so com espaco conta como ausente', quartaCapaDe(dir) === null);
  writeFileSync(join(dir, 'docs', 'quarta-capa.md'), '\nUm texto.\n\nE outro.\n\n');
  ok('o arquivo inteiro e o texto, aparado nas pontas', quartaCapaDe(dir) === 'Um texto.\n\nE outro.');
}

// --------------------------------------------------------- capa --paginas
{
  const p = obra('Capa Real');
  const svg = () => readFileSync(join(p.dir, 'capa', readdirSync(join(p.dir, 'capa')).find((f) => f.endsWith('-impressao.svg'))), 'utf8');
  const estimada = p.rodar('capa', '--formato', 'impressao');
  ok('sem --paginas a capa continua estimada e sem PDF', estimada.saida.includes('paginas estimadas')
    && !readdirSync(join(p.dir, 'capa')).some((f) => f.endsWith('.pdf')));
  const r = p.rodar('capa', '--formato', 'impressao', '--paginas', '110');
  ok('--paginas 110 da lombada de 74px', r.codigo === 0 && r.saida.includes('110 paginas informadas') && r.saida.includes('lombada de 74px'));
  ok('o SVG tem a largura da lombada real', svg().includes('width="3750"'));
  if (temResvg) {
    const bytes = readFileSync(join(p.dir, 'capa', readdirSync(join(p.dir, 'capa')).find((f) => f.endsWith('-impressao.pdf')))).toString('latin1');
    ok('o PDF da capa tem a medida do papel', bytes.startsWith('%PDF-1.4') && bytes.includes('/MediaBox [0 0 899.836 666]'));
    const xref = Number(bytes.match(/startxref\n(\d+)/)[1]);
    ok('o indice do PDF aponta para os objetos', bytes.slice(xref, xref + 4) === 'xref'
      && [...bytes.slice(xref).matchAll(/^(\d{10}) 00000 n/gm)].every((m, i) => bytes.slice(Number(m[1])).startsWith(`${i + 1} 0 obj`)));
  }
  ok('--paginas invalido e erro', ['0', '12', '1.5', 'abc'].every((n) => p.rodar('capa', '--formato', 'impressao', '--paginas', n).codigo === 1));
  ok('--paginas sem a capa de impressao e erro', p.rodar('capa', '--formato', 'ebook', '--paginas', '110').codigo === 1);
}

// ---------------------------------------------------------------- recusas
{
  const p = obra('Obra Recusada');
  const arq = p.capitulo(2, 'Segundo', 'verificar: a data\n');
  const r = p.rodar('publicar', '--conversor', conversor);
  ok('capitulo com verificar recusa, e diz qual', r.codigo === 1 && r.saida.includes('2. Segundo') && p.tem().length === 0);
  writeFileSync(arq, readFileSync(arq, 'utf8').replace('verificar: a data', 'origem: ESPECIME DE FORMA'), 'utf8');
  ok('capitulo ESPECIME tambem recusa', p.rodar('publicar', '--conversor', conversor).codigo === 1 && p.tem().length === 0);
  p.capitulo(2, 'Segundo');
  ok('miolo desconhecido e erro', p.rodar('publicar', '--miolo', 'a3').codigo === 1);
  ok('capa com miolo a5 e erro', p.rodar('publicar', '--miolo', 'a5').codigo === 1);
  ok('formato desconhecido e erro', p.rodar('publicar', '--formato', 'epub').codigo === 1);
  ok('capa sem miolo e sem --paginas e erro', p.rodar('publicar', '--formato', 'capa').codigo === 1);
  ok('nenhuma recusa deixou arquivo', p.tem().length === 0);
}

// ------------------------------------------------------------- os arquivos
if (!temDocx) {
  console.log('  --   pacote docx ausente: os arquivos de publicacao nao foram testados');
} else {
  const p = obra('Obra Pública');
  p.capitulo(4, 'Quarto', '', 'escrita');
  const r = p.rodar('publicar', '--conversor', conversor);
  ok('publicar gera ebook, miolo e capa', r.codigo === 0
    && ['ebook.docx', 'impresso.docx', 'impresso.pdf'].every((n) => existsSync(p.arq(n)))
    && (!temResvg || existsSync(p.arq('capa do impresso.pdf'))));
  ok('a capa usa as paginas contadas no PDF do miolo', r.saida.includes('200 paginas informadas'));
  ok('capitulo com prosa fora do corte e avisado', r.saida.includes('fora do livro') && r.saida.includes('4. Quarto'));

  const ebook = await abrir(p.arq('ebook.docx'));
  const impresso = await abrir(p.arq('impresso.docx'));
  const marcas = /revis[aã]o 1|NOTA-DE-REVISAO|versao de leitura|nao publicada|Un-named/i;
  ok('nenhum arquivo leva marca de revisao, nem nos metadados',
    [ebook, impresso].every((z) => !Object.values(z).some((t) => marcas.test(t || ''))));

  const doc = ebook['word/document.xml'];
  const ancoras = [...doc.matchAll(/<w:hyperlink[^>]*w:anchor="([^"]+)"/g)].map((m) => m[1]);
  const marcadores = [...doc.matchAll(/<w:bookmarkStart[^>]*>/g)].map((m) => ({ id: m[0].match(/w:id="([^"]+)"/)[1], nome: m[0].match(/w:name="([^"]+)"/)[1] }));
  ok('o sumario do ebook tem um link por entrada, todos com destino',
    ancoras.length === 4 && ancoras.every((a) => marcadores.filter((m) => m.nome === a).length === 1));
  ok('cada marcador tem id proprio', new Set(marcadores.map((m) => m.id)).size === marcadores.length);
  ok('o link leva ao titulo certo', ['O comeco', 'Primeiro', 'Segundo', 'Terceiro'].every((t, i) => {
    const par = doc.split('<w:p>').find((x) => x.includes(`w:name="${ancoras[i]}"`));
    return par?.includes(t);
  }));
  ok('o ebook nao tem campo do Word, rodape nem indice', !doc.includes('w:fldChar') && !doc.includes('w:footerReference') && !doc.includes('Índice'));
  ok('o miolo sai em 6x9', /<w:pgSz[^>]*w:w="8640"[^>]*w:h="12960"/.test(impresso['word/document.xml']));

  const cinco = p.rodar('publicar', '--formato', 'impresso', '--miolo', 'a5', '--conversor', conversor);
  ok('--miolo a5 volta ao A5', cinco.codigo === 0 && /<w:pgSz[^>]*w:w="8391"/.test((await abrir(p.arq('impresso.docx')))['word/document.xml']));
  writeFileSync(p.yaml, `${readFileSync(p.yaml, 'utf8')}\nmiolo: a5\n`, 'utf8');
  p.rodar('publicar', '--formato', 'impresso', '--conversor', conversor);
  ok('miolo do livro.yaml vale sem a opcao', /<w:pgSz[^>]*w:w="8391"/.test((await abrir(p.arq('impresso.docx')))['word/document.xml']));

  ok('conversor que nao gera PDF faz o comando falhar', p.rodar('publicar', '--formato', 'impresso', '--conversor', lixo).codigo === 1);

  p.rodar('docx');
  const leitura = await abrir(join(p.dir, 'manuscrito', readdirSync(join(p.dir, 'manuscrito')).find((f) => f.includes('revisao 1.docx'))));
  ok('a versao de leitura continua A5, com a revisao no rosto e no rodape',
    /<w:pgSz[^>]*w:w="8391"/.test(leitura['word/document.xml']) && leitura['word/document.xml'].includes('NOTA-DE-REVISAO')
    && Object.entries(leitura).some(([n, t]) => n.startsWith('word/footer') && t.includes('revisão 1')));
}

// -------------------------------------------------------------- capa dura
{
  // Os numeros esperados sao os da calculadora do KDP, e nao os da funcao.
  const perto = (a, b) => Math.abs(a - b) <= 0.003;
  const [m110, m200] = [110, 200].map(medidasDaCapaDura);
  ok('capa dura bate com a calculadora do KDP em 110 e em 200 paginas',
    perto(m110.papel.largura, 14.011) && perto(m200.papel.largura, 14.214) && perto(m110.papel.altura, 10.417)
    && m110.lombada === 131 && m200.lombada === 192);
  const p = obra('Obra Dura');
  ok('capa dura sem paginas, ou fora de 75 a 550, e erro', p.rodar('capa', '--formato', 'capa-dura').codigo === 1
    && ['74', '551'].every((n) => p.rodar('capa', '--formato', 'capa-dura', '--paginas', n).codigo === 1));
  const r = p.rodar('publicar', '--formato', 'capa-dura', '--paginas', '110');
  ok('publicar gera a capa dura, e so ela', r.codigo === 0 && (!temResvg || p.tem().join() === 'Obra Dura — capa da capa dura.pdf'));
  if (temResvg) {
    const box = readFileSync(p.arq('capa da capa dura.pdf')).toString('latin1').match(/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/);
    ok('o PDF da capa dura tem a medida do papel', perto(box[1] / 72, 14.011) && perto(box[2] / 72, 10.417));
  }
  mkdirSync(join(p.dir, 'capa'), { recursive: true });
  writeFileSync(join(p.dir, 'capa', 'arte.png'), 'x');
  ok('capa dura com arte recusa, em vez de deixar fio na borda', p.rodar('capa', '--formato', 'capa-dura', '--paginas', '110').codigo === 1);
}

// ----------------------------------------------------------------- idioma
if (temDocx) {
  const p = obra('Obra Traduzida');
  const base0 = readFileSync(p.yaml, 'utf8');
  const doc = async (idioma, nome = 'ebook') => {
    writeFileSync(p.yaml, base0 + (idioma ? `\nidioma: ${idioma}\n` : ''), 'utf8');
    const r = p.rodar('publicar', '--formato', nome, '--conversor', conversor);
    return r.codigo ? null : abrir(p.arq(`${nome}.docx`));
  };
  const [pt, en, es] = [await doc(''), await doc('en-US', 'impresso'), await doc('es')].map((z) => z['word/document.xml'] + z['word/styles.xml']);
  ok('sem idioma continua portugues, sem marca de lingua', ['Sumário', 'capítulo 01', 'parte I', 'PARTE I'].every((t) => pt.includes(t)) && !pt.includes('w:lang'));
  ok('idioma en troca todos os rotulos', ['Contents', 'chapter 01', 'part I', 'PART I', 'en-US'].every((t) => en.includes(t)) && !/Sumário|capítulo|parte I|PARTE/.test(en));
  ok('idioma es troca todos os rotulos', ['Índice', 'capítulo 01', 'es-MX'].every((t) => es.includes(t)) && !es.includes('Sumário'));
  const [fr, it] = [await doc('fr'), await doc('it')].map((z) => z['word/document.xml'] + z['word/styles.xml']);
  ok('idioma fr troca todos os rotulos', ['Sommaire', 'chapitre 01', 'partie I', 'PARTIE I', 'fr-FR'].every((t) => fr.includes(t)) && !/Sumário|capítulo/.test(fr));
  ok('idioma it troca todos os rotulos', ['Indice', 'capitolo 01', 'it-IT'].every((t) => it.includes(t)) && !/Sumário|capítulo/.test(it));
  const arqCap = p.capitulo(1, 'Primeiro');
  writeFileSync(arqCap, `${readFileSync(arqCap, 'utf8')}\n\u00ab\u00a0Pourquoi\u00a0?\u00a0\u00bb dit-il\nensuite.\n`, 'utf8');
  ok('espaco inseparavel sobrevive, e a quebra de linha vira espaco comum', (await doc('fr'))['word/document.xml'].includes('\u00ab\u00a0Pourquoi\u00a0?\u00a0\u00bb dit-il ensuite.'));
  const antes = p.tem().join();
  rmSync(p.arq('ebook.docx'));
  const ajuda = p.rodar('publicar', '--help');
  ok('--help mostra a ajuda e nao executa o comando', ajuda.codigo === 0 && ajuda.saida.includes('bookfw publicar') && antes.includes('ebook.docx') && !p.tem().join().includes('ebook.docx'));
  ok('idioma sem tabela e erro', await doc('de') === null);
}

rmSync(base, { recursive: true, force: true });
console.log(falhas ? `\n${falhas} falha(s).` : '\nOK.');
process.exit(falhas ? 1 : 0);
