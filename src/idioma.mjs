/**
 * Os rotulos que o gerador imprime e que nao vem do manuscrito, por idioma da
 * obra. A chave e `idioma:` no livro.yaml; sem ela, portugues, como sempre foi.
 * Idioma sem tabela e erro, e nao queda para o portugues: um livro em alemao
 * com "Sumario" na primeira pagina passaria calado. Ver ADR-2026-12-30.
 */
import { Erro } from './core.mjs';

const ROTULOS = {
  pt: { sumario: 'Sumário', indice: 'Índice', parte: 'parte', ato: 'ato', capitulo: 'capítulo', tag: 'pt-BR', lcid: 1046 },
  en: { sumario: 'Contents', indice: 'Index of Names', parte: 'part', ato: 'act', capitulo: 'chapter', tag: 'en-US', lcid: 1033 },
  es: { sumario: 'Índice', indice: 'Índice de nombres', parte: 'parte', ato: 'acto', capitulo: 'capítulo', tag: 'es-MX', lcid: 2058 },
  fr: { sumario: 'Sommaire', indice: 'Index des noms', parte: 'partie', ato: 'acte', capitulo: 'chapitre', tag: 'fr-FR', lcid: 1036 },
  it: { sumario: 'Indice', indice: 'Indice dei nomi', parte: 'parte', ato: 'atto', capitulo: 'capitolo', tag: 'it-IT', lcid: 1040 },
};

export function rotulosDe(cfg) {
  const v = String(cfg?.idioma ?? '').trim().toLowerCase();
  const r = ROTULOS[v ? v.split(/[-_]/)[0] : 'pt'];
  if (!r) throw new Erro(`idioma "${cfg.idioma}" sem rotulos: use um de ${Object.keys(ROTULOS).join(', ')} no livro.yaml.`);
  return { ...r, declarado: Boolean(v), Parte: r.parte[0].toUpperCase() + r.parte.slice(1) };
}
