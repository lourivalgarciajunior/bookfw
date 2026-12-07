---
status: Open
date: 2026-12-07
author: "Lourival Garcia"
adr: "docs/adr/ADR-2026-09-05-revisao-da-obra-e-um-registro-append-only-com-numero-e-data-carimbado-no-manuscrito-e-no-docx.md"
roadmap: "docs/roadmaps/backlog/ROADMAP-2026-12-07-build-e-docx-leem-o-subtitulo-da-obra-e-o-livro-yaml-declara-a-chave.md"
---

# REQ: build e docx leem o subtitulo da obra, e o livro.yaml declara a chave

> Date: 2026-12-07 | Status: Open

## Motivation

O `livro.yaml` tem uma chave `subtitulo`, e **um unico comando a le**. Medido no
codigo em 2026-12-07, na 0.10.5:

| Le `cfg.subtitulo` | Le so `cfg.titulo` |
|---|---|
| `src/capa.mjs` (296-304, `ajustarSubtitulo`) | `src/build.mjs:89` — o H1 do manuscrito |
| | `src/docx.mjs:309` — o titulo do rosto, em caixa alta |
| | `src/docx.mjs:527` — o metadado `title` do arquivo |
| | `src/docx.mjs:546-547` — o **nome do arquivo** |
| | `src/brief.mjs:54`, `src/status.mjs:19,72`, `src/novo.mjs:24,44` |

E a chave **nao esta declarada em lugar nenhum**: `templates/livro.yaml` nao a
tem, e `src/init.mjs` nao a escreve. Quem roda `bookfw init` nao tem como
descobrir que ela existe. Ela entrou pela capa e ficou so lá; a REQ de 2026-09-13
("capa quebra o subtitulo em linhas") ate declarou no escopo negativo que *"nao
cria flag nova nem chave nova no `livro.yaml`"*, porque a chave ja existia sem
nunca ter sido documentada.

### O caso real que mediu o custo, em 2026-12-07

A colecao **O Casco**, em `pessoal/book/o-casco`, decidiu nesse dia um subtitulo
por volume, no lugar do `— volume N` que era provisorio:

```
vol. 1   O Casco — A noite que ninguem testou
vol. 2   O Casco — Ate quando se fica
vol. 3   O Casco — Quem precisa de quem
```

O lugar certo para isso era `subtitulo:`. **Nao foi usado**, e a DEC da obra
registra os tres motivos medidos:

1. o manuscrito compilado dos tres comecaria com `# O Casco`, sem identificar o
   volume — e e o arquivo que o autor abre para ler a obra inteira;
2. o rosto do DOCX perderia o subtitulo, que e a unica coisa que distingue os
   tres volumes para quem recebe o arquivo;
3. **os tres DOCX e os tres PDF sairiam com o mesmo nome de arquivo** —
   `O Casco — revisao 4.docx` nos tres volumes.

O subtitulo foi para dentro do `titulo`, e o `livro.yaml` da obra ja tinha o
comentario que prova o tamanho do problema: *"O subtitulo entra no titulo quando
o plano diretor do volume decidir."* E o que se escreve quando nao se sabe que
existe campo.

### Por que o item 3 e o mais grave

E **a mesma falha** que criou a ADR-2026-09-05, num eixo que nao existia quando
ela foi escrita. Ela nasceu de dois DOCX com o mesmo nome:

> "Os Oito Modelos da Reforma Tributaria" foi ao revisor tecnico duas vezes em
> tres dias, e o segundo DOCX tinha o **mesmo nome de arquivo** do primeiro
> [...] Quem recebeu nao tinha como saber qual estava lendo.

E decidiu, por isso, que *"dois DOCX de revisoes diferentes nunca mais tem o
mesmo nome"*. A ADR resolveu o eixo **revisao**. Colecao nao existia em
2026-09-05, e o eixo **volume** ficou aberto: tres volumes na mesma revisao,
mesmo nome, e o leitor externo sem como saber qual esta lendo — que e exatamente
o que a ADR existe para impedir.

## Acceptance Criteria

- [ ] `templates/livro.yaml` declara a chave `subtitulo`, comentada, vazia por
      padrao, de modo que `bookfw init` crie uma obra em que ela e descobrivel.
- [ ] `bookfw build` emite o subtitulo sob o H1 quando a chave tem valor, no
      mesmo lugar em que a ADR-2026-09-05 ja manda escrever `_Revisao N — data_`,
      e nao emite linha nenhuma quando ela esta vazia ou ausente.
- [ ] `bookfw docx` imprime o subtitulo no rosto, entre o titulo e o genero, com
      corpo e cor proprios (nao o corpo do titulo, nao o do genero).
- [ ] O **nome do arquivo** do DOCX passa a carregar o subtitulo quando a chave
      tem valor: `<titulo> — <subtitulo> — revisao N.docx`. Sem subtitulo, o nome
      e exatamente o de hoje.
- [ ] O metadado `title` do DOCX carrega titulo e subtitulo.
- [ ] 🔴 O roadmap **mede** o comprimento do caminho resultante no Windows antes
      de fixar o formato do nome, com o caso de 70 caracteres de subtitulo que a
      REQ de 2026-09-13 documentou (`ninguem-nasce-santo`), e declara o que o
      comando faz quando o caminho passa do limite — truncar com aviso, ou
      reprovar. Nao pode sair em erro de sistema de arquivos sem mensagem.
- [ ] `bookfw pdf` continua derivando o nome do PDF do nome do DOCX, sem regra
      propria.
- [ ] Uma obra existente, com `subtitulo` ausente, gera manuscrito, DOCX e PDF
      **byte a byte iguais** aos de antes da mudanca. Conferido na colecao
      O Casco, cujos tres volumes nao usam a chave.
- [ ] `bookfw validate` nao passa a cobrar `subtitulo`: a chave e opcional.
- [ ] `npm run lint` e a suite de testes passam; `claude plugin validate .` e
      `trackfw validate` verdes.

## Negative scope — o que esta REQ NAO faz

- **Nao mexe na capa.** O `capa.mjs` ja trata o subtitulo, com quebra por
  estimativa e reducao de corpo (REQ de 2026-09-13), e esse comportamento fica
  intacto.
- **Nao torna o subtitulo obrigatorio**, nem no `init`, nem no `validate`, nem no
  plano diretor. Obra sem subtitulo e o caso normal.
- **Nao migra obra existente.** Nenhum comando reescreve `titulo` de ninguem para
  extrair subtitulo dele. A colecao O Casco continua com o subtitulo dentro do
  `titulo` ate o autor decidir mover — e mover e decisao da obra, com DEC, nao
  deste CLI.
- **Nao renomeia artefato ja gerado.** DOCX e PDF que existem ficam com o nome
  que tem; o `revisoes.md` e append-only por ADR.
- **Nao cria nocao de colecao no bookfw.** O CLI continua sem saber que
  `volumes/1`, `volumes/2` e `volumes/3` sao a mesma obra; quem sabe disso e o
  script da colecao, e isso esta declarado na DEC-2026-11-30 da obra.
- **Nao toca `brief`, `status`, `context` nem `novo`.** O subtitulo nao entra no
  briefing de cena nem no dump de contexto: ele e dado de capa e de rosto, e nao
  contrato de voz.
- **Nao mexe no `slug`**, que e o que nomeia o arquivo do manuscrito e as pastas.
- **Nao muda a numeracao de revisao, o carimbo nem o rodape.**
- **Nao publica release no npm nem no GitHub.**

## Linked ADR

ADR: docs/adr/ADR-2026-09-05-revisao-da-obra-e-um-registro-append-only-com-numero-e-data-carimbado-no-manuscrito-e-no-docx.md

<!--
Sem ADR novo, pelo mesmo motivo declarado na REQ-2026-09-13: o conserto aplica
ao `subtitulo` a decisao ja tomada para o `titulo`. A ADR-2026-09-05 fixa o
contrato do nome do arquivo e do rosto ("dois DOCX de revisoes diferentes nunca
mais tem o mesmo nome"); esta REQ estende o mesmo contrato ao eixo volume, que
nao existia quando a ADR foi escrita. Se o roadmap concluir que o limite de
caminho do Windows obriga a truncar o nome, isso **e** decisao nova e pede ADR
antes de implementar.
-->

## Blocked by ADRs
<!-- none -->

## Linked Roadmap

Roadmap: docs/roadmaps/backlog/ROADMAP-2026-12-07-build-e-docx-leem-o-subtitulo-da-obra-e-o-livro-yaml-declara-a-chave.md
