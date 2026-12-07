---
status: done
date: 2026-12-07
req: "docs/req/REQ-2026-12-07-o-divisor-de-parte-reconhece-qualquer-romano-canonico-e-nao-so-i-a-x.md"
squad: ""
---

# Roadmap: o divisor de Parte reconhece qualquer romano canonico, e nao so i a x

> Created: 2026-12-07 | Status: done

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
**Status:** ✅ Done
**Files affected:** nenhum (analise)
**Actions:**

#### 1. Enumeration completeness — a lista esta fechada

Os dois mapas existem em **um lugar so**, `src/core.mjs` 419-420, e tem **um
consumidor so**, a funcao `partes()` (422-456). Quem le o resultado sao quatro
linhas, e nenhuma delas muda: `build.mjs:117` (o divisor no markdown),
`docx.mjs:384` (a pagina PARTE), `:389` (a entrada do sumario) e `:403` (o pe
do capitulo). As quatro leem a string `parte.romano` e continuam lendo string.

Fora da lista, e de proposito: `src/biblia.mjs:94` tem um `ROMANO` proprio, de 1 a
3. Numera livro biblico (I, II e III Corintios), tres e o teto certo ali, e
unificar seria juntar coisas que so parecem iguais.

#### 2. Threat model — quem esvazia esta Wave 0

🔴 **Quem alarga a expressao regular para `[ivxlcdm]` porque 'o conserto pede'.** A
REQ pediu isso num criterio, e a medicao de 2026-12-07 mostra que o criterio
estava errado.

Primeiro, a guarda do canonico **nao basta**. De 38 palavras testadas, 29 sao
feitas so de letras romanas. A guarda salva 18 — `CID MIL DIVIDI VIL DIM LID LDL
DVD CIVIL MIMI MID VD IC ID IIII VV IM CIM` — e **onze passam**:

| texto | lido como | | texto | lido como |
|---|---|---|---|---|
| VI | 6 | | CL | 150 |
| LI | 51 | | DL | 550 |
| MI | 1001 | | ML | 1050 |
| XI | 11 | | LIV | 54 |
| XII | 12 | | MIX | 1009 |
| III | 3 | | | |

Segundo, e decisivo: **o livro nao precisa do alargamento**. Medido que com
`[ivx]` sozinho o maior romano canonico contiguo e **XXXIX = 39**, e esta obra tem
doze Partes. `XI` e `XII` usam so `x` e `i`, e **ja casam na expressao regular
de hoje** — o que falha e a tabela, nao o conjunto de letras.

Terceiro, o preco do alargamento esta medido: ele acrescenta **sete** falsos
positivos que hoje nao existem — `LI MI CL DL ML LIV MIX` —, todos palavra do
portugues ou abreviacao de unidade. Em troca de Partes de numero 50 para cima,
que nenhum livro tem.

**Conclusao: a expressao regular NAO se alarga.** O criterio da REQ foi
corrigido, e nao cumprido.

#### 3. Falsification targets — nas duas direcoes

| | Regride para um lado | Regride para o outro |
|---|---|---|
| conversao | passa a aceitar nao canonico (`IIII`, `VV`): titulo vira Parte, e obra que nao usa Parte ganha divisor do nada | continua com teto, e o teto novo e tao arbitrario quanto o dez |
| guarda do canonico | rigorosa demais e recusa romano legitimo: a obra perde divisor que tinha | ausente, e `IIII` vira Parte 4 |
| regra da ordem | passa a valer junto com a do romano, e duas regras disputam a mesma linha | deixa de valer, e obra sem romano perde todos os divisores |
| rotulo | mistura romano e numero cru no mesmo livro, que e o defeito que o contorno criaria | fica sem rotulo |

O ML-2A existe por causa da **primeira coluna**: so uma obra real, com Partes de
verdade e numeros conhecidos, mostra divisor que apareceu do nada.

#### 4. Residual declarado

🔴 **Um titulo de Parte que comece com "Vi", "Xi" ou "Iii" e lido como numero
hoje, e vai continuar.** A `ADR-2026-09-05` escreve a regra como *"algarismo romano
no inicio da primeira celula"*, e o separador e **opcional** na expressao regular
(`[—–-]?`). Entao `| Vi ou medi | 1 | ... |` casa como Parte VI com titulo "ou
medi".

E isto nao e hipotetico nesta obra: o refrao dela e *"eu vi, ou eu medi?"*, e uma
Parte com esse nome e plausivel. Mas consertar exige **tornar o separador
obrigatorio**, e isso muda a regra que a ADR escreveu — logo e REQ propria, com
ADR propria, e nao um conserto de implementacao. Fica declarado aqui para quem
escrever essa REQ nao achar que descobriu.

Tambem fora: o `ROMANO` do `biblia.mjs`, e qualquer teto novo no numero de Partes.

**Acceptance criteria:**
- [x] As quatro secoes respondidas com evidencia, e nao com assercao de uma linha
- [x] Nenhuma linha de implementacao escrita neste ML
- [x] Um criterio da REQ **refutado pela medicao**, e corrigido na REQ
- [x] O gate da wave trocado por um especifico do projeto

**Wave gates:**
```bash
grep -n "ROMANO_DE\|DE_ROMANO\|ivx" src/core.mjs
grep -rn "parte.romano" src/build.mjs src/docx.mjs
```

## Wave 1 — Implementation
> Dependencies: Wave 0. Um ML so: a conversao, a guarda do canonico e os testes
> dela sao a mesma mudanca, e separar faria um commit com o parser trocado e sem
> guarda — que e o estado em que `CID` viraria Parte 101.

### ML-1A — conversao de romano nos dois sentidos, com guarda de canonico
**Status:** ✅ Done
**Files affected:** `src/core.mjs`, `test/smoke.mjs`
**Actions:** executadas em 2026-12-07.

1. As duas tabelas sairam. No lugar, `romanoDe(n)` e `deRomano(s)`, exportadas,
   sem teto chumbado.
2. `deRomano` confere o **canonico por ida e volta**: `IIII` soma 4, mas o 4
   canonico e `IV`, nao bate e devolve `undefined`. Era a tabela que, por
   acidente, recusava o que nao estava nela — a conversao aceita tudo, e por isso
   a guarda e obrigatoria.
3. 🔴 **A expressao regular NAO foi alargada**, contra o que a REQ pedia. O
   ML-0A mediu que `[ivx]` alcanca XXXIX e que alargar custaria sete falsos
   positivos do portugues. O criterio da REQ foi corrigido.
4. Um achado da implementacao: celula **nao canonica nao se parte mais**.
   `| IIII — algo |` ficava com `romano: 'IIII'` e `titulo: 'algo'` — a celula
   partida com `ato` undefined —, e a regra da ordem nomeava a Parte com **meia
   celula**. Agora o titulo fica inteiro.
5. Conversao conferida de 1 a 50 por ida e volta, e os nao canonicos
   (`IIII VV XXXX IM VX`) todos `undefined`.

**Acceptance criteria:**
- [x] doze Partes, doze divisores, rotulos XI e XII corretos
- [x] palavra feita de letras romanas que nao e canonica fica titulo — e a
      celula fica **inteira** no titulo, que e mais do que o criterio pedia
- [x] a regra da ordem nao regride
- [x] obra de ate dez Partes sai identica (teste de quatro Partes)

**Wave gates:**
```bash
npm run check
trackfw validate
```

## Wave 2 — Regressao na obra real
> Dependencies: Wave 1.

### ML-2A — O Casco sai com as doze Partes
**Status:** ✅ Done
**Files affected:** `pessoal/book/o-casco` (um commit, o unico desta REQ fora daqui)
**Actions:** executadas em 2026-12-07.

```
antes   10 divisor(es) de Parte, do plano diretor
        ato 11 nao esta na tabela Estrutura do plano diretor — sem divisor
        ato 12 nao esta na tabela Estrutura do plano diretor — sem divisor
agora   12 divisor(es) de Parte, do plano diretor

## Parte XI — O que esta rodando
## Parte XII — Sair do quarto
```

O manuscrito mudou em **8 linhas, todas insercao** — os dois divisores —, com
zero remocoes. Nenhuma linha de prosa. A nota que registrava o limite do CLI saiu
do plano diretor da obra, e no lugar ficou o registro do conserto.

**Acceptance criteria:**
- [x] doze divisores, sem aviso
- [x] Partes XI e XII com os nomes do plano diretor
- [x] `bookfw validate` OK na obra
- [x] a nota do limite saiu do plano diretor da obra

**Wave gates:**
```bash
npm run check
trackfw validate
```
