---
status: done
date: 2026-12-30
req: "docs/req/REQ-2026-12-30-bookfw-publica-a-obra-traduzida-e-a-capa-dura-do-kdp.md"
squad: ""
---

# Roadmap: bookfw publica a obra traduzida e a capa dura do KDP

> Created: 2026-12-30 | Status: done

## Context
<!-- Derived from REQ: REQ-2026-12-30-bookfw-publica-a-obra-traduzida-e-a-capa-dura-do-kdp.md -->
REQ: docs/req/REQ-2026-12-30-bookfw-publica-a-obra-traduzida-e-a-capa-dura-do-kdp.md

## Acceptance Criteria
- [x] os critérios da REQ, conferidos por teste

## Status Legend
⬜ Pending · 🔄 In progress · ✅ Done · ❌ Blocked

## Wave 0 — Threat Model
> Dependencies: none.

### ML-0A — O que passaria calado
**Status:** ✅ Done
**Files affected:** nenhum (análise)
**Actions:**
1. Superfícies que imprimem rótulo na publicação: `src/docx.mjs` (sumário duas vezes, divisor de parte, rótulo do capítulo, índice, LCID do campo INDEX). O `build.mjs` emite "Parte" só no manuscrito de trabalho.
2. Idioma errado caindo em português passaria calado: por isso é erro.
3. Alvos: obra sem a chave tem de sair como antes; obra com a chave não pode ter rótulo em português.
4. Resíduo: a medida da capa dura vale para 6×9, preto, papel branco.
**Acceptance criteria:**
- [x] as quatro respostas acima

**Wave gates:**
```bash
grep -n "rotulosDe" src/docx.mjs
```

## Wave 1 — Implementação
> Dependencies: Wave 0

### ML-1A — Idioma e capa dura
**Status:** ✅ Done
**Files affected:** `src/idioma.mjs`, `src/docx.mjs`, `src/capa.mjs`, `src/publicar.mjs`, `bin/bookfw.mjs`, `test/publicar.mjs`, `README.md`, `CHANGELOG.md`, `package.json`
**Actions:** tabela de rótulos; formato `capa-dura`; testes nos dois sentidos.
**Acceptance criteria:**
- [x] `npm run check` verde

**Wave gates:**
```bash
npm run check
```
