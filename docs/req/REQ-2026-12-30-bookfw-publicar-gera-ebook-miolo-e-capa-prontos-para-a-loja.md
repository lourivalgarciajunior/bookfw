---
status: Done
date: 2026-12-30
author: "Lourival Garcia"
adr: "docs/adr/ADR-2026-12-30-publicacao-e-um-comando-proprio-que-gera-ebook-miolo-e-capa-sem-marca-de-revisao.md"
roadmap: "docs/roadmaps/done/ROADMAP-2026-12-30-bookfw-publicar-gera-ebook-miolo-e-capa-prontos-para-a-loja.md"
---

# REQ: bookfw publicar gera ebook miolo e capa prontos para a loja

> Date: 2026-12-30 | Status: Done

## Motivation

O bookfw nao gera arquivo de publicacao. A versao de leitura leva marcas de
revisao, o miolo e sempre A5, o sumario nao tem links e a lombada usa paginas
estimadas. Preparar "Ninguem nasce santo" para a Amazon custou uma copia
temporaria da obra e seis scripts avulsos, que se refazem a cada revisao. Ha mais
dois livros na fila.

## Acceptance Criteria

- [x] `bookfw publicar` gera ebook, miolo e capa em `manuscrito/publicacao/`;
      `--formato` escolhe quais.
- [x] Nenhum dos arquivos traz numero ou nota de revisao, "versao de leitura" nem
      "nao publicada", no texto ou nos metadados.
- [x] Capitulo com `verificar:` ou `ESPECIME` recusa a publicacao e e nomeado;
      capitulo com prosa fora do corte e avisado.
- [x] O miolo sai em 6x9 por padrao e em A5 com `miolo: a5` ou `--miolo a5`; valor
      desconhecido e erro.
- [x] O ebook tem um link interno por entrada do sumario, todos com destino, sem
      numero de pagina, sem campo do Word e sem indice de nomes.
- [x] `bookfw capa --formato impressao --paginas N` usa N na lombada, centraliza o
      titulo com folga de 0,0625 polegada de cada lado e grava o PDF da capa na
      medida do papel.
- [x] O `publicar` conta as paginas no PDF do miolo e as usa na capa.
- [x] `docx` e `capa` sem as opcoes novas geram o mesmo conteudo de antes.
- [x] Comparado com `manuscrito/publicacao/` de "Ninguem nasce santo", o resultado
      tem o mesmo texto, 110 paginas em 6x9 e a mesma medida de capa.
- [x] README e CHANGELOG descrevem o comando; `npm run check` e `trackfw validate`
      passam.

## Negative scope — o que esta REQ NAO faz

- Nao publica nada, nao acessa loja nenhuma e nao altera o livro.
- Nao gera EPUB.
- Nao muda a versao de leitura nem o nome dela.
- Nao faz capa impressa em medida diferente de 6x9, nem lombada de papel creme.
- Nao publica release do bookfw.

## Linked ADR

ADR: docs/adr/ADR-2026-12-30-publicacao-e-um-comando-proprio-que-gera-ebook-miolo-e-capa-sem-marca-de-revisao.md

## Blocked by ADRs
<!-- none -->

## Linked Roadmap

Roadmap: docs/roadmaps/done/ROADMAP-2026-12-30-bookfw-publicar-gera-ebook-miolo-e-capa-prontos-para-a-loja.md
