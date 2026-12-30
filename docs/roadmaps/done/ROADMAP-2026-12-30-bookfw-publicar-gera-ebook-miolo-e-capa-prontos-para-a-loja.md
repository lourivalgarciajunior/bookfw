---
status: done
date: 2026-12-30
req: "docs/req/REQ-2026-12-30-bookfw-publicar-gera-ebook-miolo-e-capa-prontos-para-a-loja.md"
squad: ""
---

# Roadmap: bookfw publicar gera ebook miolo e capa prontos para a loja

> Created: 2026-12-30 | Status: done

## Context
REQ: docs/req/REQ-2026-12-30-bookfw-publicar-gera-ebook-miolo-e-capa-prontos-para-a-loja.md

Tres arquivos de publicacao num comando so, com o mesmo montador do `docx`.

## Acceptance Criteria
- [x] os criterios da REQ, conferidos por teste e pela comparacao com o livro real
## Status Legend
⬜ Pending · 🔄 In progress · ✅ Done · ❌ Blocked

## Wave 0 — Threat Model
> Dependencies: none. Blocks all implementation.

### ML-0A — Threat model for this roadmap
**Status:** ✅ Done
**Files affected:** nenhum (analise)
**Actions:**

1. **Lista fechada das marcas de leitura** em `src/docx.mjs`: rosto (numero e nota),
   rodape, carimbo de ressalva do capitulo, `description` dos metadados e nome do
   arquivo. No `build` ha mais uma, que nao passa por aqui.
2. **O que passaria calado:** ressalva suprimida em vez de recusada; link para
   marcador que nao existe; capa com paginas de um PDF velho; contagem de paginas
   que le zero e vira lombada minima. Cada um vira recusa ou teste.
3. **Alvo de falsificacao:** o teste compara `docx` e `capa` sem opcoes novas com a
   saida da `main`, porque "sai igual a antes" e afirmacao facil de quebrar.

**Wave gates:**
```bash
grep -n "rev\b\|description" src/docx.mjs
```

## Wave 1 — Implementacao
> Sequencial: ML-1A e ML-1B se encontram em `src/publicar.mjs`.

### ML-1A — modo de publicacao no montador do DOCX
**Status:** ✅ Done
**Files affected:** `src/docx.mjs`
**Actions:** modo `ebook` e `impresso`, tamanho do miolo, recusa por ressalva, sumario com links
**Acceptance:** criterios 2, 3, 4 e 5 da REQ
**Validation:** `node test/publicar.mjs`

### ML-1B — capa com paginas reais e PDF, e o comando publicar
**Status:** ✅ Done
**Files affected:** `src/capa.mjs`, `src/pdf.mjs`, `src/publicar.mjs`, `bin/bookfw.mjs`
**Actions:** `--paginas`, lombada centralizada, PDF da capa, contagem de paginas, orquestracao
**Acceptance:** criterios 1, 6 e 7 da REQ
**Validation:** `node test/publicar.mjs`

**Wave gates:**
```bash
node test/publicar.mjs
```

## Wave 2 — Prova e documentacao
> Dependencies: Wave 1.

### ML-2A — testes, README, CHANGELOG e comparacao com o livro real
**Status:** ✅ Done
**Files affected:** `test/publicar.mjs`, `package.json`, `README.md`, `CHANGELOG.md`
**Actions:** testes por criterio; rodar numa copia de "Ninguem nasce santo" e comparar
**Acceptance:** criterios 8, 9 e 10 da REQ
**Validation:** `npm run check` e `trackfw validate`

**Wave gates:**
```bash
npm run check
trackfw validate
```

## Evidencia (2026-12-30)

Rodado numa copia de "Ninguem nasce santo", revisao 8, e comparado com os arquivos
feitos a mao em `manuscrito/publicacao/`:

- miolo: 110 paginas de 6x9, texto igual em todas;
- ebook: 737 paragrafos iguais; 23 links, os 23 no titulo certo; nenhum campo;
- capa: 12,4977 x 9,25 polegadas, lombada de 74px;
- `docx` e `capa` sem opcao nova: DOCX, SVG e PNG iguais aos da `main`.

A comparacao achou um defeito, corrigido: o `Bookmark` do `docx` 9.7.1 repete o
mesmo `w:id` em todos os marcadores.
