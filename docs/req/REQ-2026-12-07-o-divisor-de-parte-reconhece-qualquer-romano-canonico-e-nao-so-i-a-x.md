---
status: Done
date: 2026-12-07
author: "Lourival Garcia"
adr: "docs/adr/ADR-2026-09-05-o-divisor-de-parte-sai-da-tabela-estrutura-do-plano-diretor-casado-pelo-ato-do-capitulo.md"
roadmap: "docs/roadmaps/done/ROADMAP-2026-12-07-o-divisor-de-parte-reconhece-qualquer-romano-canonico-e-nao-so-i-a-x.md"
---

# REQ: o divisor de Parte reconhece qualquer romano canonico, e nao so i a x

> Date: 2026-12-07 | Status: Done

## Motivation

Uma obra com **mais de dez Partes** perde os divisores da decima primeira em
diante, sem erro e com o `validate` verde.

Medido em 2026-12-07, no `bookfw` 0.10.5, em `src/core.mjs`:

```
419  const ROMANO_DE = { 1: 'I', ..., 10: 'X' };
420  const DE_ROMANO = { i: 1, ..., x: 10 };
442  const m = primeira.match(/^([ivx]+)\b\s*[—–-]?\s*(.*)$/i);
444  ato: m ? DE_ROMANO[m[1].toLowerCase()] : undefined,
454  if (!ato) return;
```

As duas tabelas param em dez. A linha `| XI — O que esta rodando | ... |` casa na
expressao regular (`x` e `i` estao no conjunto), mas `DE_ROMANO['xi']` e
`undefined`, o `ato` fica `undefined`, e a linha 454 descarta a Parte em silencio.

### O caso real, no mesmo dia

A obra **O Casco**, em `pessoal/book/o-casco`, deixou de ser uma colecao de tres
volumes e voltou a ser um livro so, com as **doze** Partes que os tres planos
diretores tinham nomeado. O `build` disse:

```
  10 divisor(es) de Parte, do plano diretor
  ato 11 nao esta na tabela Estrutura do plano diretor — sem divisor
  ato 12 nao esta na tabela Estrutura do plano diretor — sem divisor
```

O manuscrito de 84.398 palavras sai com as Partes I a X e **sem as duas
ultimas**, que sao justamente onde o livro fecha. O aviso existe e e honesto —
nao e falha silenciosa de todo —, mas a mensagem culpa a tabela do autor, e a
tabela esta certa: o limite e do CLI.

### Por que o contorno obvio nao serve

O `partes()` tem duas regras, e a segunda e a tentacao: *"Sem romano em NENHUMA
linha, vale a ordem"* (`comRomano` na linha 451). Tirar os romanos das doze
celulas faria as doze Partes casarem pela posicao. Mas o rotulo do divisor e
`x.romano || ROMANO_DE[ato] || String(ato)` (linha 455), e sem romano na celula
ele cai no `ROMANO_DE`, que tambem para em dez — entao sairia "Parte I" a
"Parte X" e depois **"Parte 11"** e **"Parte 12"**, em dois sistemas de numeracao
no mesmo livro. O contorno troca um defeito visivel por um pior.

### O que isto NAO e

Nao e pedido de obra com muitas Partes. E a ausencia de limite declarado: o
codigo nao diz em lugar nenhum que dez e o teto, o `validate` nao reprova a
decima primeira linha, e o plano diretor do autor nao tem como saber. Um teto que
existe sem estar escrito e um teto que se descobre tarde — neste caso, com o
livro pronto.

## Acceptance Criteria

- [x] `src/core.mjs` troca as duas tabelas por **conversao**, nos dois sentidos,
      sem teto chumbado: de inteiro para romano e de romano para inteiro.
- [x] 🔴 A leitura aceita **somente romano canonico**, conferido por ida e volta:
      o texto casado converte para inteiro e, convertido de volta, tem de dar o
      mesmo texto. Sem isso, alargar o conjunto de letras cria falso positivo com
      palavra do portugues — `CID`, `MIL`, `DIVIDI` sao todas feitas de letras
      romanas, e viriam a ser lidas como numero de Parte.
- [x] 🔴 **A expressao regular NAO se alarga, e este criterio foi corrigido na
      execucao.** Ele pedia `[ivxlcdm]`, e o ML-0A mediu que isso estava errado por
      duas razoes. Primeira: o livro nao precisa — com `[ivx]` sozinho o maior
      romano canonico contiguo e **XXXIX = 39**, e `XI` e `XII` usam so `x` e `i`,
      ja casando na expressao de hoje; o que falha e a tabela. Segunda: alargar
      acrescenta **sete** falsos positivos que hoje nao existem — `LI` (51),
      `MI` (1001), `CL` (150), `DL` (550), `ML` (1050), `LIV` (54) e `MIX`
      (1009) —, todos palavra do portugues ou abreviacao de unidade, em troca de
      Partes de numero 50 para cima, que nenhum livro tem. **O conjunto fica
      `[ivx]`, e a guarda do canonico entra do mesmo jeito**, porque e ela que
      recusa `IIII` e `VV` sem depender de a tabela nao ter a chave.
- [x] As duas regras do `partes()` ficam de pe: casa pelo romano quando ha romano,
      e pela ordem quando **nenhuma** linha tem.
- [x] O rotulo do divisor nunca mistura os dois sistemas: ou e romano em todas as
      Partes, ou e numero em todas.
- [x] Obra com dez Partes ou menos gera manuscrito e DOCX **sem diferenca** em
      relacao a antes. Conferido por contagem de divisores e de paragrafos.
- [x] O caso de O Casco passa a emitir **doze** divisores, e o `build` deixa de
      avisar sobre os atos 11 e 12.
- [x] `npm run lint` e a suite passam; `trackfw validate` verde.

## Negative scope — o que esta REQ NAO faz

- **Nao toca o `ROMANO` do `src/biblia.mjs`** (linha 94), que vai de 1 a 3. E
  outro dominio: numera livro biblico (I, II e III Corintios, Joao, Pedro), e tres
  e o teto certo ali. Unificar os dois seria juntar coisas que so parecem iguais.
- **Nao poe teto novo** no numero de Partes, nem no `validate`. A obra que
  quiser trinta Partes e problema do autor, e nao do gerador.
- **Nao muda o formato da tabela de Partes**, nem o nome das colunas, nem a
  forma de achar a tabela pelo cabecalho.
- **Nao muda o campo `ato`** do capitulo, que continua numero e continua sendo o
  que casa com a Parte.
- **Nao mexe em `build.mjs`, `docx.mjs` nem `capa.mjs`.** Os quatro consumidores
  de `parte.romano` (`build.mjs:117`, `docx.mjs:384`, `:389`, `:403`) leem a
  string e continuam lendo a string.
- **Nao renumera nada em obra nenhuma**, nem reescreve plano diretor de ninguem.
- **Nao melhora a mensagem de aviso** do `build` para dizer que o limite era do
  CLI: depois desta REQ o limite nao existe mais, e a mensagem volta a ser
  verdadeira como esta (ato fora da tabela e, de fato, tabela incompleta).
- **Nao publica release** no npm nem no GitHub.

## Linked ADR

ADR: docs/adr/ADR-2026-09-05-o-divisor-de-parte-sai-da-tabela-estrutura-do-plano-diretor-casado-pelo-ato-do-capitulo.md

<!--
Sem ADR novo: a decisao de como o divisor de Parte sai, e de que ele casa pelo
`ato` do capitulo contra a tabela do plano diretor, e de 2026-09-05 e nao muda.
Esta REQ conserta a implementacao de uma das duas regras dessa decisao — o
casamento por romano —, que tinha teto de dez sem que a ADR, o codigo ou o gate
dissessem isso em lugar nenhum.
-->

## Blocked by ADRs
<!-- none -->

## Linked Roadmap

Roadmap: docs/roadmaps/done/ROADMAP-2026-12-07-o-divisor-de-parte-reconhece-qualquer-romano-canonico-e-nao-so-i-a-x.md
