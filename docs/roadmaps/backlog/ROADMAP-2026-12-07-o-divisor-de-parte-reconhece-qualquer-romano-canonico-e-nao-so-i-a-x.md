---
status: backlog
date: 2026-12-07
req: "docs/req/REQ-2026-12-07-o-divisor-de-parte-reconhece-qualquer-romano-canonico-e-nao-so-i-a-x.md"
squad: ""
---

# Roadmap: o divisor de Parte reconhece qualquer romano canonico, e nao so i a x

> Created: 2026-12-07 | Status: backlog

## Context
REQ: docs/req/REQ-2026-12-07-o-divisor-de-parte-reconhece-qualquer-romano-canonico-e-nao-so-i-a-x.md

As duas tabelas de romano em `src/core.mjs` (linhas 419 e 420) param em dez. A
linha `| XI — ... |` casa na expressao regular, mas `DE_ROMANO['xi']` e
`undefined`, e a linha 454 descarta a Parte. Obra com mais de dez Partes perde os
divisores da decima primeira em diante, com o `validate` verde.

Medido no mesmo dia, em O Casco, que voltou a ser um livro so com doze Partes:
o `build` emitiu dez e avisou dos atos 11 e 12. O manuscrito de 84.398 palavras
sai sem as duas Partes onde o livro fecha.

## Acceptance Criteria
- [ ] conversao nos dois sentidos, sem teto chumbado, no lugar das duas tabelas
- [ ] leitura aceita **so romano canonico**, conferido por ida e volta, para que
      alargar o conjunto de letras nao leia `CID` nem `MIL` como numero de Parte
- [ ] as duas regras do `partes()` ficam: casa por romano, ou pela ordem quando
      nenhuma linha tem romano
- [ ] o rotulo nunca mistura romano e numero cru no mesmo livro
- [ ] obra com dez Partes ou menos sai sem diferenca
- [ ] O Casco passa a emitir doze divisores
- [ ] `npm run check` e `trackfw validate` verdes
## Status Legend
⬜ Pending · 🔄 In progress · ✅ Done · ❌ Blocked

## Wave 0 — Threat Model
> Dependencies: none. Blocks all implementation.

### ML-0A — Threat model for this roadmap
**Status:** ⬜ Pending
**Files affected:**
**Actions:**
1. Enumeration completeness — is the list of surfaces in this roadmap complete? Name what is missing, or show the list is closed. Do not limit the search to the files already named by the REQ — before declaring the list closed, search the repository for other places that emit the same artifact or the same pattern (for example, grep for the literal the final artifact contains).
2. Threat model — who empties this Wave 0 without breaking any written rule, and how?
3. Falsification targets in both directions — for each surface, what breaks when the behavior regresses, and what breaks when it regresses the opposite way?
4. Declared residual — what this design accepts not covering.
**Acceptance criteria:**
- [ ] The four sections above answered with evidence, not a one-line assertion
- [ ] No implementation line written for this ML

**Wave gates:**
```bash
# Wave 0 gate — replace this placeholder with a project-specific check before
# marking ML-0A done. Do not remove the gate; replace its command (AC13).
# each line runs as a separate sh -c — see docs/cli-parity.md rule 5
exit 1  # placeholder gate fails closed until ML-0A replaces it — see docs/cli-parity.md
```

## Wave 1 — Implementation
> Dependencies: Wave 0. Um ML so: a conversao, a guarda do canonico e os testes
> dela sao a mesma mudanca, e separar faria um commit com o parser trocado e sem
> guarda — que e o estado em que `CID` viraria Parte 101.

### ML-1A — conversao de romano nos dois sentidos, com guarda de canonico
**Status:** ⬜ Pending
**Files affected:** `src/core.mjs`, `test/smoke.mjs`
**Actions:**
1. Em `src/core.mjs`, trocar `ROMANO_DE` e `DE_ROMANO` (419-420) por duas
   funcoes: inteiro para romano, e romano para inteiro. Sem teto chumbado.
2. A leitura confere o **canonico por ida e volta**: converte para inteiro e,
   de volta para romano, tem de dar o mesmo texto, ignorando caixa. Nao batendo,
   devolve `undefined` e a celula segue sendo titulo.
3. Alargar a expressao regular da linha 442 para `[ivxlcdm]`. A guarda do
   canonico e que decide, e nao o conjunto de letras.
4. Preservar as duas regras: `comRomano` (451) e a ordem (453).
5. Testes no `test/smoke.mjs`:
   - obra com doze Partes emite doze divisores, com os rotulos XI e XII;
   - celula `| CID — algo |` e `| MIL — algo |` continuam titulo, e nao Parte;
   - `| IIII — algo |` (nao canonico) continua titulo;
   - obra sem romano em nenhuma linha continua casando pela ordem;
   - obra com quatro Partes sai com o mesmo numero de divisores de antes.
**Acceptance criteria:**
- [ ] doze Partes, doze divisores, rotulos XI e XII corretos
- [ ] palavra feita de letras romanas que nao e canonica fica titulo
- [ ] a regra da ordem nao regride
- [ ] obra de ate dez Partes sai identica

**Wave gates:**
```bash
npm run check
trackfw validate
```

## Wave 2 — Regressao na obra real
> Dependencies: Wave 1.

### ML-2A — O Casco sai com as doze Partes
**Status:** ⬜ Pending
**Files affected:** nenhum neste repositorio
**Actions:**
1. Em `pessoal/book/o-casco`, rodar `bookfw build` e conferir que sai
   `12 divisor(es) de Parte` e que nao ha aviso de ato fora da tabela.
2. Conferir os rotulos das Partes XI e XII no manuscrito.
3. Tirar do plano diretor da obra a nota que registra o limite do CLI — ela
   deixa de ser verdadeira, e nota que descreve defeito consertado engana a
   proxima leitura. Isso **e** commit na obra, e e o unico desta REQ.
**Acceptance criteria:**
- [ ] doze divisores, sem aviso
- [ ] Partes XI e XII com os nomes do plano diretor
- [ ] `bookfw validate` OK na obra
- [ ] a nota do limite saiu do plano diretor da obra

**Wave gates:**
```bash
npm run check
trackfw validate
```
