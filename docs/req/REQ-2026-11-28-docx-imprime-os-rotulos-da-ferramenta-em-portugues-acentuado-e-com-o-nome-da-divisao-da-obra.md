---
status: Done
date: 2026-11-28
author: "Lourival Garcia"
adr: "docs/adr/ADR-2026-09-05-revisao-da-obra-e-um-registro-append-only-com-numero-e-data-carimbado-no-manuscrito-e-no-docx.md"
roadmap: "docs/roadmaps/done/ROADMAP-2026-11-28-docx-imprime-os-rotulos-da-ferramenta-em-portugues-acentuado-e-com-o-nome-da-divisao-da-obra.md"
---

# REQ: docx imprime os rotulos da ferramenta em portugues acentuado e com o nome da divisao da obra

> Date: 2026-11-28 | Status: Done

## Motivation

O DOCX que vai a revisor tecnico leva textos que nao vem do manuscrito, e sim
do gerador. Medido em 2026-11-28 na obra `pessoal/book/os-oito-modelos`,
revisao 17 (leitura editorial da obra inteira, decisao D3 do veredito):

- sob cada titulo de capitulo sai "capitulo 01 · ato 1" (`src/docx.mjs`,
  rotulo do capitulo): sem acento, e com "ato" numa obra cujo plano diretor
  divide em **Partes** — o proprio DOCX abre o divisor como "PARTE I";
- o rosto e o manuscrito costurado carimbam "Revisao 17 — 2026-11-28"
  (`carimbo`, `src/revisao.mjs`), e o rodape "revisao 17", sem acento;
- o rosto imprime o `genero` do `livro.yaml` mesmo quando ele e o valor de
  fabrica "a definir" do `init`.

O livro inteiro esta acentuado; o leitor ve a diferenca e a atribui ao autor.

## Acceptance Criteria

- [x] AC1 — O rotulo do capitulo no DOCX sai "capítulo NN" (com acento).
- [x] AC2 — Quando o plano diretor tem a tabela de Partes e ela tem linha para o `ato` do capitulo, o rotulo diz "parte <romano>"; sem a linha, continua "ato N"; sem `ato`, so o numero.
- [x] AC3 — O carimbo de leitura — rosto do DOCX e linha sob o titulo do manuscrito do `build` — sai "Revisão N — AAAA-MM-DD"; o rodape do DOCX sai "revisão N".
- [x] AC4 — O console (`status`, `build`, `docx`), o nome do arquivo DOCX ("— revisao N.docx") e o `pdf` ficam como estao: o nome do arquivo e chave do `pdf` e de registros de obra.
- [x] AC5 — O rosto nao imprime o genero quando ele e vazio ou "a definir".
- [x] AC6 — `npm run check` passa, com teste de fumaca cobrindo AC1 a AC5, provado por mutacao.

## Negative scope — o que esta REQ NAO faz

- Nao acentua o valor do `genero` nem nenhum campo do `livro.yaml`: e texto da obra, e mudar exige DEC dela.
- Nao muda a nota da revisao nem o formato de `docs/revisoes.md` (append-only, ADR-2026-09-05); a nota e texto do autor.
- Nao muda o nome do DOCX nem do PDF, nem a data ISO do carimbo.
- Nao acentua as mensagens de console nem o cabecalho de `docs/revisoes.md`.
- Nao regenera DOCX de obra nenhuma.

## Linked ADR

ADR: docs/adr/ADR-2026-09-05-revisao-da-obra-e-um-registro-append-only-com-numero-e-data-carimbado-no-manuscrito-e-no-docx.md

Nenhum ADR novo. Aplica o ADR-2026-09-05 (revisao carimbada no rosto e no rodape) e o ADR-2026-09-05 do divisor de Parte; troca so a forma do texto impresso.

## Blocked by ADRs
<!-- none -->

## Linked Roadmap

Roadmap: docs/roadmaps/done/ROADMAP-2026-11-28-docx-imprime-os-rotulos-da-ferramenta-em-portugues-acentuado-e-com-o-nome-da-divisao-da-obra.md
