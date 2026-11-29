---
status: done
date: 2026-11-28
req: "docs/req/REQ-2026-11-28-docx-imprime-os-rotulos-da-ferramenta-em-portugues-acentuado-e-com-o-nome-da-divisao-da-obra.md"
squad: ""
---

# Roadmap: docx imprime os rotulos da ferramenta em portugues acentuado e com o nome da divisao da obra

> Created: 2026-11-28 | Status: done

## Context

REQ: docs/req/REQ-2026-11-28-docx-imprime-os-rotulos-da-ferramenta-em-portugues-acentuado-e-com-o-nome-da-divisao-da-obra.md

Sem ADR novo: o rosto, o rodape e o rotulo do capitulo ja existem por decisao
(ADR-2026-09-05 da revisao e do divisor de Parte); muda so o texto que o gerador
escreve. Motivado pela decisao D3 da leitura da obra `os-oito-modelos`,
revisao 17.

## Acceptance Criteria

- [x] Rotulo do capitulo acentuado e com o nome da divisao (AC1, AC2).
- [x] Carimbo de leitura e rodape acentuados; console, nome de arquivo e pdf intactos (AC3, AC4).
- [x] Genero "a definir" ou vazio fora do rosto (AC5).
- [x] `npm run check` verde, com teste provado por mutacao (AC6).

## Status Legend
⬜ Pending · 🔄 In progress · ✅ Done · ❌ Blocked

## Wave 0 — Threat Model
> Dependencies: none. Blocks all implementation.

### ML-0A — Threat model for this roadmap
**Status:** ✅ Done
**Files affected:** este roadmap
**Actions:**
1. Enumeration completeness — `grep -rn "carimbo(\|cfg.genero" src` e leitura
   de `src/docx.mjs` em 2026-11-28: `carimbo` e chamado por `build.mjs:95`
   (linha do manuscrito), `build.mjs:141`, `docx.mjs:568` e `status.mjs:26`
   (console, em minusculas) e `docx.mjs:325` (rosto). O rodape e
   `docx.mjs:494`; o nome do arquivo, `docx.mjs:537`, e lido pelo `pdf.mjs`.
   O rotulo do capitulo so existe em `docx.mjs:387`. O `genero` vai ao rosto
   so em `docx.mjs:313`; `capa.mjs` normaliza diacritico para a paleta,
   `brief` e `status` so o imprimem.
2. Threat model — quem esvazia isto sem quebrar regra escrita: trocar o
   `carimbo` inteiro, o que acentua o console e quebra quem compara saida de
   terminal; acentuar o nome do DOCX, que o `pdf` procura por "revisao N"; um
   teste que so monta obra sem tabela de Partes, que passa imprimindo "parte"
   para qualquer ato ou nunca.
3. Falsification targets — regride para o lado antigo: o DOCX volta a dizer
   "capitulo", ou "ato" com tabela de Partes, ou "Revisao" sem acento (o teste
   le o `document.xml`). Regride para o lado oposto: "parte" aparece sem linha
   na tabela, o console passa a dizer "revisão", ou o nome do DOCX muda (o
   teste exige "— revisao N.docx" e a saida de console antiga).
4. Declared residual — DOCX e manuscritos ja gerados mantem o texto antigo ate
   o proximo `docx`/`build`; a nota da revisao continua como o autor a
   escreveu.
**Acceptance criteria:**
- [x] The four sections above answered with evidence, not a one-line assertion
- [x] No implementation line written for this ML

**Wave gates:**
```bash
grep -n "carimbo(\|cfg.genero\|capitulo " src/docx.mjs src/build.mjs src/status.mjs
```

## Wave 1 — Implementation
> Dependencies: Wave 0. Um ML so: codigo e teste mudam juntos.

### ML-1A — os rotulos que o gerador escreve saem em portugues
**Status:** ✅ Done
**Files affected:** `src/revisao.mjs`, `src/build.mjs`, `src/docx.mjs`, `test/smoke.mjs`, `CHANGELOG.md`, `package.json`, `package-lock.json`
**Actions:**
1. Em `src/revisao.mjs`, `carimboDeLeitura(r)` = "Revisão N — data"; `carimbo` fica para o console.
2. `build.mjs:95` e o rosto do `docx.mjs` usam `carimboDeLeitura`; o rodape diz "revisão N".
3. Rotulo do capitulo: "capítulo NN", e "parte <romano>" quando `partes()` tem o ato, senao "ato N".
4. Rosto sem genero vazio ou "a definir".
5. `test/smoke.mjs`: obra com e sem tabela de Partes; conferir `document.xml` e manuscrito, e que console e nome do arquivo nao mudaram. Mutacao em cada lado.
6. Subir para 0.10.5 e registrar no `CHANGELOG.md`.
**Acceptance criteria:**
- [x] AC1 a AC5 da REQ cobertos pelo teste novo
- [x] Mutacao faz o teste falhar; sem ela, `npm run check` verde

**Evidencia (2026-11-28):** `npm run check` OK. Mutacoes, uma por vez: "capitulo" sem acento derruba 4
testes; divisao sempre "ato" derruba 1; genero sempre impresso derruba 1; `carimboDeLeitura` sem
acento derruba 3. No DOCX da obra `os-oito-modelos`, revisao 17: "capítulo 01  ·  parte I" ate o 24,
"Revisão 17 — 2026-11-28" no rosto e "revisão 17" no rodape.

**Wave gates:**
```bash
npm run check
trackfw validate
```
