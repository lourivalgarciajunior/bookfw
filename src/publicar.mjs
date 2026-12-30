/**
 * Os arquivos que vao para a loja: ebook, miolo do impresso e capa do impresso.
 * Nenhum deles leva marca de revisao. O bookfw nao acessa loja nenhuma: ele
 * deixa os arquivos em `manuscrito/publicacao/`. Ver ADR-2026-12-30.
 *
 * A ordem importa: a lombada depende do numero de paginas, que so existe no PDF
 * do miolo.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { Erro, acharProjeto, c, lerConfig, rel } from './core.mjs';
import { MIOLOS, docx, ressalva } from './docx.mjs';
import { converterUm, paginasDoPdf } from './pdf.mjs';
import { capa } from './capa.mjs';
import { selecao } from './build.mjs';

const PADRAO = ['ebook', 'impresso', 'capa'];
// A capa dura so sai quando pedida: nem todo livro tem, e ela exige 75 paginas.
const FORMATOS = [...PADRAO, 'capa-dura'];

export async function publicar(args) {
  const raiz = acharProjeto();
  const cfg = lerConfig(raiz);
  const pedidos = args.formato ? String(args.formato).split(',').map((x) => x.trim()) : PADRAO;
  for (const f of pedidos) if (!FORMATOS.includes(f)) throw new Erro(`--formato deve ser um de ${FORMATOS.join(', ')}`);

  const miolo = String(args.miolo ?? (cfg.miolo || '6x9')).trim().toLowerCase();
  if (!Object.hasOwn(MIOLOS, miolo)) throw new Erro(`miolo deve ser um de ${Object.keys(MIOLOS).join(', ')}. Veio "${miolo}".`);
  const capas = pedidos.filter((f) => f === 'capa' || f === 'capa-dura');
  if (capas.length && miolo !== '6x9') {
    throw new Erro('a capa do impresso so existe em 6x9. Com outro miolo, use --formato ebook,impresso.');
  }

  const titulo = String(cfg.titulo || '').trim();
  if (!titulo) throw new Erro('sem `titulo` no livro.yaml.');
  if (/[<>:"/\\|?*]/.test(titulo)) {
    throw new Erro('o titulo tem um caractere que o Windows nao aceita em nome de arquivo. Ajuste o `titulo` do livro.yaml.');
  }

  // Suposicao nao vai para a loja. Na leitura ela sai carimbada; aqui, recusa.
  const { caps, todos } = selecao(raiz, args.desde || 'pronto');
  const pendentes = caps.filter((x) => ressalva(x.fm, cfg));
  if (pendentes.length) {
    throw new Erro([
      `${pendentes.length} capitulo(s) com ressalva — nada foi gerado:`,
      ...pendentes.map((x) => `         ${x.numero}. ${x.fm.titulo}`),
      '       Confira e limpe `verificar:` (ou `origem: ESPECIME`) antes de publicar.',
    ].join('\n'));
  }
  const fora = todos.filter((x) => !caps.includes(x) && x.estado !== 'abandonado' && x.palavras > 0);
  for (const x of fora) console.log(`  ${c.yellow('fora do livro')} ${x.numero}. ${x.fm.titulo} (${x.estado})`);

  const arquivo = (nome) => join(raiz, 'manuscrito', 'publicacao', `${titulo} — ${nome}`);
  const pdf = arquivo('impresso.pdf');

  if (pedidos.includes('ebook')) {
    const alvo = arquivo('ebook.docx');
    const r = await docx(args, { tipo: 'ebook', miolo: 'a5', alvo });
    console.log(`${c.green('ebook gerado')}  ${rel(raiz, alvo)}`);
    console.log(c.dim(`  ${r.capitulos} capitulos | sumario com ${r.links} link(s)${r.revisao ? ` | texto da revisao ${r.revisao.numero}` : ''}`));
  }

  if (pedidos.includes('impresso')) {
    const alvo = arquivo('impresso.docx');
    const r = await docx(args, { tipo: 'impresso', miolo, alvo });
    const conv = converterUm(alvo, pdf, args.conversor);
    console.log(`${c.green('miolo gerado')}  ${rel(raiz, pdf)}`);
    console.log(c.dim(`  ${miolo} | ${paginasDoPdf(pdf)} paginas | conversor ${conv.rotulo}${r.revisao ? ` | texto da revisao ${r.revisao.numero}` : ''}`));
    if (conv.tipo !== 'word') console.log(c.yellow('  confira os numeros do sumario e do indice: so o Word os atualiza com garantia'));
  }

  if (capas.length) {
    let paginas = args.paginas;
    if (paginas === undefined) {
      if (!existsSync(pdf)) throw new Erro('a capa precisa do numero de paginas: gere o impresso antes, ou informe --paginas N.');
      paginas = paginasDoPdf(pdf);
      if (!paginas) throw new Erro(`nao deu para contar as paginas de ${rel(raiz, pdf)}. Informe --paginas N.`);
    }
    const saidas = { capa: ['impressao', 'capa do impresso.pdf'], 'capa-dura': ['capa-dura', 'capa da capa dura.pdf'] };
    for (const f of capas) {
      const [formato, nome] = saidas[f];
      await capa({ formato, paginas, escurecer: args.escurecer, tipografica: args.tipografica }, arquivo(nome));
    }
  }
}
