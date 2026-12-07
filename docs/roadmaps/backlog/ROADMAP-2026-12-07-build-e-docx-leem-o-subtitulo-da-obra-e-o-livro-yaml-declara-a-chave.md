---
status: backlog
date: 2026-12-07
req: "docs/req/REQ-2026-12-07-build-e-docx-leem-o-subtitulo-da-obra-e-o-livro-yaml-declara-a-chave.md"
squad: ""
---

# Roadmap: build e docx leem o subtitulo da obra, e o livro.yaml declara a chave

> Created: 2026-12-07 | Status: backlog

## Context
REQ: docs/req/REQ-2026-12-07-build-e-docx-leem-o-subtitulo-da-obra-e-o-livro-yaml-declara-a-chave.md

O `livro.yaml` tem uma chave `subtitulo` que **so o `capa.mjs` le**, e que nao
esta declarada no `templates/livro.yaml` nem escrita pelo `init.mjs`. Medido em
2026-12-07, na 0.10.5: `build.mjs:89`, `docx.mjs:309` (rosto), `docx.mjs:527`
(metadado) e `docx.mjs:546-547` (nome do arquivo) usam so `cfg.titulo`.

O custo esta medido num caso real do mesmo dia: a colecao O Casco decidiu um
subtitulo por volume e **nao pudera usar a chave**, porque os tres manuscritos
comecariam com `# O Casco`, o rosto perderia o subtitulo, e os tres DOCX sairiam
com o mesmo nome. E a mesma falha que criou a ADR-2026-09-05 — dois DOCX com o
mesmo nome, e o leitor sem saber qual esta lendo — num eixo que nao existia
quando ela foi escrita: volume, e nao revisao.

## Acceptance Criteria
- [ ] `templates/livro.yaml` declara `subtitulo`, comentada e vazia, e o `init` a
      cria descobrivel
- [ ] `build` emite o subtitulo sob o H1 quando ha valor, e nada quando nao ha
- [ ] `docx` imprime o subtitulo no rosto, entre o titulo e o genero, com corpo
      proprio, e no metadado `title`
- [ ] o nome do arquivo do DOCX carrega o subtitulo quando ha valor; sem valor, e
      byte a byte o nome de hoje
- [ ] o limite de caminho do Windows esta **medido** antes de o formato do nome
      ser fixado, e o comando tem comportamento declarado quando passa dele
- [ ] obra sem a chave gera manuscrito, DOCX e PDF identicos aos de antes,
      conferido nos tres volumes de O Casco
- [ ] `validate` nao passa a cobrar a chave; `npm run check` e `trackfw validate`
      verdes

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
> Dependencies: Wave 0. Os dois MLs correm em paralelo: nao compartilham arquivo
> nenhum — o ML-1A mexe em `templates/livro.yaml` e `src/build.mjs`, o ML-1B so
> em `src/docx.mjs`.

### ML-1A — a chave fica declarada, e o build a emite sob o H1
**Status:** ⬜ Pending
**Files affected:** `templates/livro.yaml`, `src/build.mjs`, `test/smoke.mjs`
**Actions:**
1. Em `templates/livro.yaml`, acrescentar a chave junto do bloco do titulo:
   `# subtitulo: (opcional) o subtitulo da obra, que sai no rosto, no manuscrito
   e no nome do arquivo` e, abaixo, `subtitulo:` sem valor. Comentada por que: o
   `init` nao sabe o subtitulo, e chave com valor de fabrica mentiria no rosto —
   e o mesmo motivo que fez o `docx.mjs:314` tratar `genero: a definir` como
   vazio.
2. Em `src/build.mjs:89`, emitir a linha do subtitulo **sob o H1**, no mesmo
   lugar em que a ADR-2026-09-05 manda escrever `_Revisao N — data_`, e antes
   dela. Sem valor na chave, nao emitir linha nenhuma — nem linha em branco a
   mais.
3. Teste no `test/smoke.mjs`: obra com subtitulo emite a linha; obra sem
   subtitulo gera manuscrito **identico** ao de antes da mudanca.
**Acceptance criteria:**
- [ ] `bookfw init` cria `livro.yaml` em que a chave e descobrivel sem ler o codigo
- [ ] com subtitulo, o manuscrito tem titulo, subtitulo e carimbo de revisao, nessa ordem
- [ ] sem subtitulo, o manuscrito e byte a byte o de antes
- [ ] o `build` diz na saida quantas linhas de cabecalho emitiu, ou nao muda a saida

**Wave gates:**
```bash
npm run check
```

### ML-1B — o rosto e o metadado do DOCX levam o subtitulo
**Status:** ⬜ Pending
**Files affected:** `src/docx.mjs`, `test/smoke.mjs`
**Actions:**
1. Em `src/docx.mjs:309`, depois do paragrafo do titulo em caixa alta e **antes**
   do paragrafo do genero (linha 314-318), emitir o subtitulo com corpo e cor
   proprios — nao o corpo 52 do titulo, nao o corpo 20 cinza do genero.
2. Seguir o padrao ja decidido para o genero: chave vazia ou ausente deixa o
   paragrafo vazio guardando o espaco, para o rosto nao subir.
3. Em `src/docx.mjs:527`, o metadado `title` passa a carregar titulo e subtitulo.
4. Teste: rosto com e sem subtitulo; DOCX sem subtitulo identico ao de antes.
**Acceptance criteria:**
- [ ] o rosto tem titulo, subtitulo e genero, nessa ordem e com tres corpos distintos
- [ ] sem subtitulo, o rosto nao sobe e o DOCX sai identico ao de antes
- [ ] o metadado `title` carrega os dois

**Wave gates:**
```bash
npm run check
```

## Barreira — o nome do arquivo e decisao, e nao conserto
> O ML-2A pode concluir que o limite de caminho do Windows obriga a truncar. Isso
> **e** decisao nova e pede ADR antes de o ML-2B existir, pelo motivo declarado
> no comentario da REQ. Nenhuma linha de `docx.mjs` se escreve nesta wave antes
> de o ML-2A fechar.

## Wave 2 — O nome do arquivo
> Dependencies: Wave 1 inteira. O ML-2B mexe em `src/docx.mjs`, que o ML-1B
> tambem mexe: sequencial por arquivo compartilhado, e por isso a barreira.

### ML-2A — medir o caminho no Windows, e decidir
**Status:** ⬜ Pending
**Files affected:** nenhum (medicao); eventualmente `docs/adr/`
**Actions:**
1. Medir o comprimento do caminho completo com o formato
   `<titulo> — <subtitulo> — revisao N.docx`, no caso de 70 caracteres de
   subtitulo que a REQ-2026-09-13 documentou (`ninguem-nasce-santo`:
   "o que Maria, Jose, Pedro, Paulo e outros fizeram quando a vida apertou"),
   dentro de um caminho de projeto realista — incluir o caso de colecao,
   `<raiz>/volumes/3/manuscrito/`.
2. Medir o que o Windows faz de fato quando passa de 260 caracteres sem
   `LongPathsEnabled`: qual erro, de que camada, e com que mensagem.
3. Decidir e declarar: truncar com aviso, reprovar com mensagem, ou aceitar o
   erro do sistema. **Se a escolha for truncar, escrever ADR antes do ML-2B.**
4. Conferir se o `pdf` herda o problema: ele deriva o nome do DOCX.
**Acceptance criteria:**
- [ ] os dois comprimentos medidos estao escritos, com o comando que os mediu
- [ ] o erro do Windows esta reproduzido e citado, e nao suposto
- [ ] a decisao esta declarada, com ADR se for truncamento
- [ ] o caso do `pdf` esta conferido

**Wave gates:**
```bash
node -e "console.log(require('path').resolve('.').length)"
```

### ML-2B — o nome do arquivo carrega o subtitulo
**Status:** ⬜ Pending
**Files affected:** `src/docx.mjs`, `test/smoke.mjs`
**Actions:**
1. Em `src/docx.mjs:546-547`, o nome passa a
   `<titulo> — <subtitulo> — revisao N.docx` quando ha subtitulo. Sem subtitulo,
   exatamente o nome de hoje, nas duas formas (com revisao e "versao de leitura").
2. Aplicar o que o ML-2A decidiu para caminho longo.
3. Teste: dois volumes com o mesmo `titulo` e subtitulos diferentes produzem
   **nomes diferentes** — que e o caso de O Casco e o motivo desta REQ.
**Acceptance criteria:**
- [ ] dois volumes, mesmo titulo, subtitulos diferentes, nomes de arquivo diferentes
- [ ] obra sem subtitulo mantem o nome de hoje, nas duas formas
- [ ] o comportamento de caminho longo e o que o ML-2A declarou

**Wave gates:**
```bash
npm run check
trackfw validate
```

## Wave 3 — Regressao na obra real
> Dependencies: Wave 2.

### ML-3A — os tres volumes de O Casco saem identicos
**Status:** ⬜ Pending
**Files affected:** nenhum neste repositorio
**Actions:**
1. Nos tres volumes de `pessoal/book/o-casco`, que **nao** usam a chave, rodar
   `build`, `docx` e `pdf` e comparar com os artefatos de antes: manuscrito por
   hash, DOCX e PDF por nome e por contagem de paginas (125, 98 e 160 na revisao
   4).
2. Rodar `bookfw validate` nos tres.
3. Nao commitar nada na obra: a comparacao e medicao, e a decisao de mover o
   subtitulo do `titulo` para a chave e da obra, com DEC.
**Acceptance criteria:**
- [ ] manuscrito dos tres com o mesmo hash de antes, descontado o fim de linha
- [ ] DOCX e PDF com o mesmo nome e o mesmo numero de paginas
- [ ] `validate` OK nos tres
- [ ] nenhum commit na obra

**Wave gates:**
```bash
npm run check
trackfw validate
```
