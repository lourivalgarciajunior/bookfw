---
status: Accepted
date: 2026-12-30
author: "Lourival Garcia"
---

# ADR: Edicao traduzida e capa dura saem da mesma obra por idioma e por formato

> Date: 2026-12-30 | Status: Accepted

## Context

O autor pediu *Ninguém nasce santo* em inglês e espanhol, em ebook, capa comum e
capa dura. O gerador imprime rótulos fixos em português (sumário, índice,
capítulo, parte), e a única capa de impresso é a da capa comum, com medida que a
capa dura não aceita.

## Decision

1. A edição traduzida é um projeto bookfw próprio, com `idioma:` no `livro.yaml`.
   A chave troca os rótulos e a língua do DOCX. Sem ela, nada muda.
2. Idioma sem tabela é erro, e não queda para o português.
3. A capa dura é o formato `capa-dura`, pedido por nome. As medidas vêm da
   calculadora do KDP, lida com 110 e com 200 páginas em 2026-12-30.
4. Capa dura com arte recusa: a arte teria de continuar pela dobra.

## Consequences

- Traduzir para um quarto idioma pede uma linha na tabela.
- A medida é de um miolo 6×9, preto, em papel branco. Outro papel ou corte pede
  nova leitura da calculadora.

## Alternatives Considered

- **Rótulos soltos no `livro.yaml`:** mais flexível, e cada obra repetiria a tabela.
- **Capa dura no padrão do `publicar`:** faria falhar livro com menos de 75 páginas.
