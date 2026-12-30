---
status: done
date: 2026-12-30
req: "docs/req/REQ-2026-12-30-a-quarta-capa-sai-de-docs-quarta-capa-md-quando-o-arquivo-existe.md"
squad: ""
---

# Roadmap: A quarta capa sai de docs quarta-capa md quando o arquivo existe

> Created: 2026-12-30 | Status: done

## Context
REQ: docs/req/REQ-2026-12-30-a-quarta-capa-sai-de-docs-quarta-capa-md-quando-o-arquivo-existe.md

A contracapa ganha fonte propria, preserva paragrafo e avisa em vez de cortar.

## Acceptance Criteria
- [x] os criterios da REQ, conferidos por teste e pela comparacao com o livro real

## Status Legend
⬜ Pending · 🔄 In progress · ✅ Done · ❌ Blocked

## Wave 0 — Threat Model
> Dependencies: none. Blocks all implementation.

### ML-0A — O que passaria calado
**Status:** ✅ Done
**Files affected:** nenhum (analise)
**Actions:**

1. **Lista fechada do que decide a contracapa hoje**, em `src/capa.mjs`:
   `planoDiretor(raiz)` -> `secao(pd.corpo, 'Promessa')` -> `resumo(..., 900)` ->
   `semMarcacao` -> `svgVerso` (que faz `.slice(0, 18)`) e `versoInvadeCodigo`
   (que repete o mesmo slice antes de medir).
2. **O que passaria calado se eu nao olhasse:**
   - arquivo novo lido mas passado pelo `resumo()`, que devolve so o PRIMEIRO
     paragrafo — a contracapa de cinco paragrafos sairia com um, e pareceria
     funcionar;
   - paragrafo perdido no `quebrar()`, que divide por `/\s+/`;
   - texto cortado no `.slice(0, 18)` sem aviso, com o aviso do codigo de barras
     tambem silenciado, porque ele mede DEPOIS do corte;
   - arquivo so com espaco em branco virando contracapa em branco, em vez de
     cair na Promessa;
   - regressao na capa de ebook e na miniatura, que nao tem contracapa.
3. **Alvo de falsificacao:** o teste tem de provar que um livro SEM o arquivo
   novo sai com a MESMA contracapa de antes. "Nao quebrei nada" e a afirmacao
   mais facil de quebrar deste roadmap.

**Wave gates:**
```bash
grep -n "slice(0, 18)\|resumo(secao\|function svgVerso" src/capa.mjs
```

## Wave 1 — Implementacao
> Sequencial: os tres MLs se encontram em `src/capa.mjs`.

### ML-1A — A fonte propria, e a precedencia
**Status:** ✅ Done
**Files affected:** `src/capa.mjs`
**Actions:**

1. Exportar `quartaCapaDe(raiz)`: le `docs/quarta-capa.md`; devolve o conteudo
   com `trim()`, ou `null` quando o arquivo nao existe ou so tem espaco.
2. No `capa()`, a fonte passa a ser: arquivo proprio, senao Promessa, senao
   Premissa, senao vazio. O texto do arquivo passa por `semMarcacao` e **nao**
   pelo `resumo()`.
3. Guardar a origem numa variavel (`docs/quarta-capa.md` ou
   `Promessa do plano diretor`) para a saida e para o aviso.

**Acceptance:** livro com o arquivo usa o arquivo inteiro; livro sem ele sai
identico a antes.

**Validation:**
```bash
node -e "import('./src/capa.mjs').then(m=>console.log(typeof m.quartaCapaDe))"
```

### ML-1B — Paragrafo preservado, e o limite vindo da geometria
**Status:** ✅ Done
**Files affected:** `src/capa.mjs`
**Actions:**

1. `linhasDoVerso(blurb, largura, altura)`: quebra por paragrafo (`/\n{2,}/`),
   aplica `quebrar()` em cada um, junta com uma linha em branco entre eles, e
   devolve `{ linhas, cabem, cortadas }`, com `cabem` derivado da geometria —
   do `topo` (0.3 da altura) ate o topo da area do codigo de barras.
2. `svgVerso` passa a usar essa funcao em vez do `.slice(0, 18)`, e pula a linha
   em branco em vez de emitir `<text>` vazio.
3. `versoInvadeCodigo` passa a usar a mesma funcao, para medir o que de fato foi
   composto.

**Acceptance:** cinco paragrafos saem como cinco blocos; o numero de linhas que
cabem deixa de ser constante.

**Validation:**
```bash
grep -n "slice(0, 18)" src/capa.mjs
```

### ML-1C — Avisar em vez de cortar, e dizer de onde veio
**Status:** ✅ Done
**Files affected:** `src/capa.mjs`
**Actions:**

1. Quando `cortadas > 0`, somar aos `avisosDaGrafica` um aviso que diz quantas
   linhas sobraram e de qual fonte vieram.
2. Acrescentar a origem da quarta capa a linha de saida que ja diz a arte e o
   genero.

**Acceptance:** texto grande demais avisa com numero; a saida nomeia a fonte.

**Validation:**
```bash
npm run lint
```

## Wave 2 — Prova
> Depende da Wave 1.

### ML-2A — Teste, README e versao
**Status:** ✅ Done
**Files affected:** `test/publicar.mjs`, `README.md`, `package.json`
**Actions:**

1. Teste: livro de fixture **sem** o arquivo sai com a contracapa de hoje;
   **com** o arquivo, sai com o texto dele, com os paragrafos separados; arquivo
   so com espaco cai na Promessa; texto grande demais produz o aviso.
2. README: a secao "Publicar"/"A capa" passa a citar `docs/quarta-capa.md`, a
   precedencia e o contrato do arquivo.
3. `version` para 0.11.0 — e comportamento novo, nao correcao.

**Acceptance:** `npm run check` verde, `trackfw validate` sem violacoes.

**Validation:**
```bash
npm run check
```

### ML-2B — Prova no livro real
**Status:** ✅ Done
**Files affected:** nenhum (medicao)
**Actions:**

1. Em `C:\dev\pessoal\book\o-casco`, rodar a build desta arvore:
   `bookfw publicar --formato capa --paginas 382`.
2. Conferir que a contracapa passou a trazer o texto de `docs/quarta-capa.md`,
   que comeca com "Vinte e quatro verificacoes dizem que esta tudo conforme".
3. **Nao alterar nada** no repositorio do livro: ele e campo de prova.

**Acceptance:** a contracapa do PDF do livro mostra o texto proprio.

**Validation:**
```bash
bookfw publicar --formato capa --paginas 382
```
