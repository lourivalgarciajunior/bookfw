---
status: Done
date: 2026-12-30
author: ""
adr: "docs/adr/ADR-2026-12-30-edicao-traduzida-e-capa-dura-saem-da-mesma-obra-por-idioma-e-por-formato.md"
roadmap: "docs/roadmaps/done/ROADMAP-2026-12-30-bookfw-publica-a-obra-traduzida-e-a-capa-dura-do-kdp.md"
---

# REQ: bookfw publica a obra traduzida e a capa dura do KDP

> Date: 2026-12-30 | Status: Done
| Linear Issue: 
| Jira Issue: 

## Motivation
O livro *Ninguém nasce santo* vai sair em inglês e espanhol e em capa dura, e o
bookfw imprime os rótulos só em português e só conhece a capa comum.

## Acceptance Criteria
- [x] `idioma: en`, `es`, `fr` e `it` trocam sumário, índice, capítulo e parte.
- [x] Sem `idioma:`, os rótulos continuam em português e o DOCX não ganha marca de língua.
- [x] Idioma sem tabela é erro.
- [x] `publicar --formato capa-dura` gera o PDF na medida da calculadora do KDP.
- [x] Capa dura sem páginas, fora de 75 a 550, ou com arte, é erro.
- [x] `npm run check` e `trackfw validate` sem falha.

## Escopo negativo

- O bookfw não traduz texto nem acessa loja.
- Não se faz sobrecapa, papel creme nem outro corte na capa dura.
- Não se muda a referência bíblica: o gate dela continua só para português.

## Linked ADR
<!-- Reference the ADR that governs this requirement -->
ADR: docs/adr/ADR-2026-12-30-edicao-traduzida-e-capa-dura-saem-da-mesma-obra-por-idioma-e-por-formato.md

## Blocked by ADRs
<!-- none -->

## Linked Roadmap
<!-- Reference the roadmap that implements this requirement -->
Roadmap: docs/roadmaps/done/ROADMAP-2026-12-30-bookfw-publica-a-obra-traduzida-e-a-capa-dura-do-kdp.md
