---
status: Done
date: 2026-12-30
author: ""
adr: "docs/adr/ADR-2026-12-30-a-quarta-capa-tem-fonte-propria-e-o-limite-dela-vem-da-geometria.md"
roadmap: "docs/roadmaps/done/ROADMAP-2026-12-30-a-quarta-capa-sai-de-docs-quarta-capa-md-quando-o-arquivo-existe.md"
---

# REQ: A quarta capa sai de docs quarta-capa md quando o arquivo existe

> Date: 2026-12-30 | Status: Done
| Linear Issue: 
| Jira Issue: 

## Motivation

A quarta capa sai hoje dos primeiros 900 caracteres da seção **Promessa ao
leitor** do plano diretor (`src/capa.mjs`, no `capa()`). Medido no livro real
*O Casco*, em 2026-12-30, o resultado é texto correto, que cabe na área e não
invade o código de barras — e que começa assim:

> Este livro promete um suspense em que a ameaça não tem rosto: ninguém mente,
> ninguém sabota…

**É o plano falando, não o livro.** A Promessa é o contrato que o gate cobra da
obra, escrito para governar; a contracapa é onde o leitor decide comprar. São
dois textos com dois trabalhos, e hoje um faz os dois.

O caminho óbvio — reescrever a Promessa para servir de contracapa — contamina a
governança: o contrato passaria a ser escrito pensando em vender. O autor de
*O Casco* decidiu o contrário em 2026-12-30, e já escreveu o texto próprio; ele
está inerte no repositório do livro enquanto o CLI não souber lê-lo.

🔴 **E há um corte silencioso no caminho.** `svgVerso` faz `.slice(0, 18)` nas
linhas, e `versoInvadeCodigo` faz o mesmo antes de checar o código de barras.
Com a Promessa isso nunca aparece, porque `resumo(..., 900)` já aparou antes.
Com texto escrito à mão, some o fim da contracapa **sem aviso nenhum** — e o
aviso que existe (`o texto da quarta capa entra na area do codigo de barras`)
não dispara, porque as linhas excedentes foram descartadas antes da conta.

🔴 **O `resumo()` também não serve a texto escrito à mão:** ele devolve
`t.split(/\n{2,}/)[0]`, o **primeiro parágrafo**. Uma contracapa de cinco
parágrafos sairia com um. E `quebrar()` divide por `/\s+/`, então quebra de
parágrafo não sobrevive: o texto viraria um bloco só.

## Acceptance Criteria

- [x] `docs/quarta-capa.md`, quando existe e não está vazio, é a fonte da quarta
      capa; o **conteúdo inteiro** do arquivo é o texto, sem título, sem
      frontmatter e sem comentário.
- [x] Arquivo ausente, vazio ou só com espaço em branco **cai na Promessa do
      plano diretor**, exatamente como hoje — inclusive o corte em 900
      caracteres e a queda para a Premissa.
- [x] O texto do arquivo **não passa pelo `resumo()`**: parágrafos são
      preservados e saem separados por uma linha em branco na contracapa.
      A marcação markdown continua sendo removida (`semMarcacao`).
- [x] O número de linhas que cabem na contracapa é **derivado da geometria** — do
      alto do bloco até o topo da área do código de barras —, e não a constante
      18.
- [x] Texto que não cabe **avisa**, dizendo quantas linhas sobraram e de qual
      fonte vieram, em vez de sumir calado. O aviso do código de barras continua.
- [x] A saída do comando diz **de onde veio** a quarta capa, como já diz de onde
      veio a arte e quanto escureceu.
- [x] Livro sem `docs/quarta-capa.md` e sem plano diretor continua com a
      contracapa vazia, e não inventada.
- [x] `npm run check` sem falha, e `trackfw validate` sem violações.

## Escopo negativo — o que NÃO se faz aqui

- Não se mexe na seção Promessa do plano diretor, nem no `resumo()`, nem no
  gate que cobra a Promessa.
- Não se cria chave nova no `livro.yaml`: o caminho do arquivo é fixo.
- Não se mexe na capa de ebook nem na miniatura — a quarta capa só existe no
  formato `impressao`.
- Não se muda a tipografia, a margem, o corpo nem a posição do bloco da
  contracapa; só a fonte do texto, a preservação de parágrafo e o aviso.
- Não se escreve o texto de contracapa de livro nenhum.

## Linked ADR
ADR: docs/adr/ADR-2026-12-30-a-quarta-capa-tem-fonte-propria-e-o-limite-dela-vem-da-geometria.md

## Blocked by ADRs
<!-- none -->

## Linked Roadmap
Roadmap: docs/roadmaps/done/ROADMAP-2026-12-30-a-quarta-capa-sai-de-docs-quarta-capa-md-quando-o-arquivo-existe.md
