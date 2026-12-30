---
status: Accepted
date: 2026-12-30
author: "Lourival Garcia"
---

# ADR: Publicacao e um comando proprio que gera ebook miolo e capa sem marca de revisao

> Date: 2026-12-30 | Status: Accepted

## Context

O `docx` gera a versao de **leitura**: o arquivo que vai a um revisor, com o
numero e a nota da revisao no rosto, "revisao N" no rodape e o carimbo de
ressalva. Tudo isso e certo para quem revisa e errado para quem compra.

Em 29 e 30/12/2026, "Ninguem nasce santo" foi preparado para a Amazon. Os
arquivos sairam do bookfw rodado numa copia temporaria da obra sem
`docs/revisoes.md`, mais seis scripts avulsos: tamanho de pagina, links do
sumario, metadados, lombada e PDF da capa. A cada revisao, tudo se refaz a mao.

Medido nesse trabalho:

- **o Word nao cria os links do sumario.** Acrescentar `\h` ao campo TOC montado
  com campos TC nao gerou nenhum link; foi preciso escrever `w:hyperlink`.
- **a lombada estimada erra.** `paginasDe` supoe 250 palavras por pagina e deu
  103 paginas; o PDF tem 110.
- **o titulo da lombada sai fora do centro**, porque a linha de base e que fica
  no centro, e com 0,62 da largura nao sobra a folga de 0,0625 polegada.

## Decision

1. **`bookfw publicar` e comando proprio**, e nao opcao do `docx`. Ele grava em
   `manuscrito/publicacao/`, com os nomes `<titulo> — ebook.docx`,
   `<titulo> — impresso.docx`, `<titulo> — impresso.pdf` e
   `<titulo> — capa do impresso.pdf`.
2. **O desenho da pagina continua um so.** O `publicar` chama o mesmo montador do
   `docx` com um modo; nao ha segundo gerador para defasar.
3. **Capitulo com ressalva recusa a publicacao**, dizendo qual. O corte padrao e
   `pronto`, e capitulo com prosa que ficou de fora e nomeado na saida.
4. **O sumario do ebook e escrito pelo bookfw**, com link interno por entrada, sem
   numero de pagina e sem depender do Word. O ebook nao leva indice de nomes nem
   rodape: o leitor de ebook nao tem pagina fixa.
5. **O miolo impresso e 6x9 por padrao**, com a mancha de texto igual a do A5: a
   diferenca vai toda para as margens, e a paginacao nao muda. `miolo: a5` no
   `livro.yaml`, ou `--miolo`, escolhe o outro.
6. **As paginas da capa saem do PDF do miolo**, contadas, e nao estimadas.
   `--paginas N` informa a mao.
7. **O PDF da capa e escrito sem dependencia nova**: uma pagina com a imagem que o
   `resvg` ja rasteriza, a 300 dpi, na medida exata do papel.

## Consequences

**A favor**

- Um comando refaz os tres arquivos a cada revisao, em qualquer obra.
- A versao de leitura nao muda, e nem a capa estimada: obra que nao usa as opcoes
  novas sai igual a antes.

**Contra**

- O numero de paginas depende do conversor. Word e LibreOffice paginam diferente,
  e a lombada vale para o PDF que saiu junto dela.
- A capa em PDF e imagem, e nao vetor. A 300 dpi e o que a grafica pede.
- A medida da lombada vale para papel branco. Creme fica para quando houver obra
  que o use.
- As folgas da lombada e a area do codigo de barras vieram de fonte secundaria. O
  visualizador da loja continua sendo a palavra final.

## Alternatives Considered

- **`bookfw docx --publicacao`.** Recusada: publicar sao tres arquivos que dependem
  um do outro (a capa precisa do PDF), e o `docx` faz um.
- **Limpar o DOCX de leitura depois de pronto.** Recusada: e o que os scripts
  faziam, e quebra a cada mudanca do gerador.
- **EPUB.** Fora de escopo: a loja aceita DOCX, e o EPUB pede outro montador.
