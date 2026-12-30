---
status: Accepted
date: 2026-12-30
author: ""
---

# ADR: A quarta capa tem fonte propria e o limite dela vem da geometria

> Date: 2026-12-30 | Status: Accepted

## Context

A quarta capa saía dos primeiros 900 caracteres da seção **Promessa ao leitor**
do plano diretor. Medido no livro real *O Casco* em 2026-12-30, o resultado
compunha certo — cabia na área, não invadia o código de barras — e dizia a coisa
errada:

> Este livro promete um suspense em que a ameaça não tem rosto: ninguém mente,
> ninguém sabota…

A Promessa é o **contrato** que o gate cobra da obra, escrita para governar. A
contracapa é onde o leitor decide comprar. Dois textos, dois trabalhos, uma
fonte só.

Três coisas estavam amarradas nisso, e as três só aparecem com texto escrito à
mão — com a Promessa nenhuma aparece, porque `resumo(..., 900)` aparava antes:

1. **`resumo()` devolve o primeiro parágrafo** (`t.split(/\n{2,}/)[0]`). Uma
   contracapa de cinco parágrafos sairia com um, e pareceria funcionar.
2. **`quebrar()` divide por `/\s+/`**, então quebra de parágrafo não sobrevive: o
   texto viraria um bloco só.
3. **`svgVerso` fazia `.slice(0, 18)`**, e `versoInvadeCodigo` repetia o mesmo
   slice **antes** de medir o código de barras. O corte descartava justamente as
   linhas que invadiriam, então o aviso quase nunca saía. Era um aviso que o
   próprio código silenciava.

Medido na geometria de hoje (6×9 a 300 dpi): `corpo` 68, `topo` 810, topo da
faixa do código de barras 2265. A última linha que cabe é a **14ª**, e não a
18ª — o 18 vinha de estimativa, e cortava três ou quatro linhas caladas.

## Decision

**1. A contracapa tem fonte própria: `docs/quarta-capa.md`.** O arquivo inteiro
é o texto — sem título, sem frontmatter, sem comentário. Ele tem precedência
sobre a Promessa; ausente, vazio ou só com espaço, cai na Promessa, como sempre
caiu. Caminho fixo, sem chave nova no `livro.yaml`.

**2. O texto próprio não passa pelo `resumo()`.** Passa só pelo `semMarcacao`,
porque o autor escreve markdown. Parágrafos são preservados e saem separados por
uma linha em branco.

**3. O limite de linhas vem da geometria, e não de constante.**
`linhasDoVerso(blurb, largura, altura)` conta quantas linhas cabem entre o alto
do bloco e a faixa do código de barras, e é a mesma função que desenha.

**4. O que não cabe é avisado com número, e não cortado calado.** O aviso diz
quantas linhas sobraram, de quantas cabem, e qual fonte encurtar.

**5. `versoInvadeCodigo` sai.** Com o limite vindo da geometria, texto nunca
alcança a faixa do código: a função passaria a nunca retornar `true`. Guardar
uma checagem que não pode disparar é pior que não ter checagem — ela fica no
código parecendo proteção. O que ela protegia agora é garantido por construção.

## Consequences

- **O autor passa a poder escrever a contracapa sem tocar na governança.** A
  Promessa volta a ser só contrato.
- A capacidade declarada cai de 18 para **14 linhas** na medida de hoje. Não é
  perda: as linhas 15 a 18 nunca foram impressas onde deviam — elas desciam para
  a faixa do código de barras.
- **Contracapa que não cabe deixa de sair pela metade em silêncio.** Isso vai
  aparecer em obra que já existe: em *O Casco*, o texto escrito à mão ficou
  acima do limite e o comando acusou, o que é exatamente o ponto.
- Uma função exportada sai da API do módulo (`versoInvadeCodigo`), e o teste que
  a usava passa a provar o novo contrato.
- O limite é **só vertical**, mais conservador que o antigo, que também olhava a
  largura da linha. Uma linha curta lá embaixo caberia na vida real e não cabe
  aqui. Em impressão, previsível vale mais que o último milímetro.

## Alternatives Considered

| Opção | Por que não |
|---|---|
| Reescrever a seção Promessa do plano diretor para servir de contracapa | contamina a governança: o contrato passaria a ser escrito pensando em vender |
| Chave `quarta_capa:` no `livro.yaml` apontando o arquivo | configuração para um caminho que ninguém vai querer diferente; o `livro.yaml` guarda decisão de obra, não caminho de arquivo |
| Manter o `.slice(0, 18)` e só trocar a fonte do texto | o corte silencioso é metade do problema, e com texto à mão ele passa a acontecer sempre |
| Manter `versoInvadeCodigo` medindo o texto inteiro, sem corte | dois avisos para a mesma causa, disparando sempre juntos |
| Aumentar o corpo/área da contracapa para caber mais | mexeria na tipografia da capa, que está fora do escopo desta mudança |
