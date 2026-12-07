---
status: done
date: 2026-12-07
req: "docs/req/REQ-2026-12-07-build-e-docx-leem-o-subtitulo-da-obra-e-o-livro-yaml-declara-a-chave.md"
squad: ""
---

# Roadmap: build e docx leem o subtitulo da obra, e o livro.yaml declara a chave

> Created: 2026-12-07 | Status: done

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
**Status:** ✅ Done
**Files affected:** nenhum (analise)
**Actions:**

#### 1. Enumeration completeness — a lista da REQ estava incompleta

A REQ nomeou cinco superficies: `templates/livro.yaml`, `src/init.mjs`,
`src/build.mjs:89`, `src/docx.mjs:309`, `:527` e `:546-547`. A varredura de
2026-12-07 achou **duas que ela nao nomeou**, e as duas importam.

**(a) `src/pdf.mjs:23` consome o nome do arquivo por expressao regular.**

```
const REVISAO_DOCX = /^(?!~\$)(.+) — revisao (\d+)\.docx$/;
```

Medido: `(.+)` e guloso, entao `O Casco — A noite que ninguem testou — revisao
4.docx` casa, com `m[1]` = `O Casco — A noite que ninguem testou` e `m[2]` = `4`.
E `revisoesComDocx` usa **so `m[2]`** — o `m[1]` e capturado e nunca comparado
com `cfg.titulo`. O PDF deriva o nome por `arquivo.replace(/\.docx$/, '.pdf')`.
**Conclusao: o `pdf` nao precisa de mudanca** — mas isso foi medido, e nao
suposto, e por isso o criterio da REQ sobre o `pdf` esta satisfeito por
construcao.

**(b) `src/docx.mjs:546-547` nao sanitiza o nome do arquivo.** O
`texto(cfg.titulo)` entra cru no caminho. Existem **duas** guardas contra `:` no
repositorio, e nenhuma cobre este campo:

```
src/novo.mjs:5    checaTitulo  — titulo de DEC, PD, SUM
src/cap.mjs:149   cap retitle  — titulo de capitulo
  'Titulo com ":" — o NTFS trunca o arquivo para 0 byte. Use travessao ou hifen.'
```

O `titulo` do `livro.yaml` **nao passa por guarda nenhuma**, e o nome do DOCX o
usa cru. Por o `subtitulo` no nome acrescenta um **segundo** campo sem guarda.

**Superficies conferidas e deliberadamente fora:** `src/brief.mjs:54` e
`src/status.mjs:19,72` (o subtitulo nao e contrato de voz — escopo negativo da
REQ); `src/novo.mjs:24,44` (titulo de artefato de governanca, nao da obra);
`src/capa.mjs` (ja trata o subtitulo, REQ-2026-09-13); `src/build.mjs:80,112,116`
e `src/cap.mjs` (titulo de fragmento, de Parte e de capitulo — outra coisa);
`src/markdown.mjs:7` (nome de arquivo em comentario).

**A lista esta fechada em:** `templates/livro.yaml`, `src/build.mjs:89`,
`src/docx.mjs:309`, `:527`, `:546-547`. O `src/pdf.mjs` entra como superficie
**conferida sem mudanca**.

#### 2. Threat model — quem esvazia esta Wave 0 sem quebrar regra escrita

**O autor que escreve dois-pontos no subtitulo.** `subtitulo: Uma pergunta:
quem fica?` passa por tudo: o `validate` nao cobra a chave (criterio da REQ), o
`init` nao a valida, e nenhuma das duas guardas de `:` olha para o `livro.yaml`.
No Windows, `... — Uma pergunta: quem fica? — revisao 4.docx` faz o NTFS abrir um
**alternate data stream**, e o arquivo fica com **0 byte** — sem erro, codigo de
saida 0, e o autor manda ao revisor um arquivo vazio.

E a mesma armadilha que o `checaTitulo` existe para impedir, chegando por um
campo que o `checaTitulo` nao ve. **O ML-2B tem de guardar o `subtitulo`**, com a
mensagem das guardas que ja existem.

**Segundo vetor, menor:** o autor que poe o subtitulo inteiro no `titulo` — que e
o que O Casco fez em 2026-12-07 — e depois preenche a chave tambem, ficando com o
subtitulo duas vezes no nome. Nada reprova. Fica como residual declarado: o CLI
nao sabe o que o autor quis dizer, e migrar esta no escopo negativo da REQ.

#### 3. Falsification targets — nas duas direcoes

| Superficie | Regride para um lado | Regride para o outro |
|---|---|---|
| `build.mjs:89` | emite linha (ou linha em branco) sem subtitulo: **todo** manuscrito de **toda** obra muda, e o `revisoes.md` passa a divergir do que registrou | nunca emite: a feature nao faz nada, e o manuscrito da colecao continua sem identificar o volume |
| `docx.mjs:309` | paragrafo sempre presente: o rosto desce em obra sem subtitulo, e o DOCX de toda obra muda | ausente mesmo com subtitulo: quem recebe o arquivo continua sem o que distingue os volumes |
| `docx.mjs:546` | anexa ` — ` sempre: **renomeia o DOCX de toda obra**, e os PDF antigos ficam orfaos no `manuscrito/` (o `pdf.mjs` pareia por nome) | nunca anexa: a colisao que esta REQ existe para consertar continua |
| `docx.mjs:527` | metadado duplicado ou vazio | metadado so com o titulo |
| guarda do `:` | reprova subtitulo legitimo com dois-pontos sem alternativa | aceita, e entrega 0 byte em silencio |

O teste de regressao do ML-3A existe por causa da **primeira coluna**: as tres
regressoes de um lado so aparecem numa obra que **nao** usa a chave, e O Casco e
essa obra, com tres volumes e numeros conhecidos.

#### 4. Residual declarado — o que este desenho aceita nao cobrir

- **O `titulo` do `livro.yaml` continua sem guarda de `:`.** E anterior a esta
  REQ, vale para toda obra desde a 0.1, e consertar muda o comportamento de
  projeto existente. Fica fora, declarado, e o ML-2B guarda **so** o campo novo.
- **Comprimento de caminho**: o ML-2A mede, e pode concluir que precisa de ADR.
  Ate ele fechar, nada se escreve sobre o nome do arquivo (barreira).
- **Subtitulo repetido** no `titulo` e na chave: o CLI nao detecta.
- **A quebra por estimativa da capa** continua estimativa (residual da
  ADR-2026-08-31 da capa).
- **O CLI continua sem nocao de colecao** — escopo negativo da REQ.

**Acceptance criteria:**
- [x] As quatro secoes respondidas com evidencia, e nao com assercao de uma linha
- [x] Nenhuma linha de implementacao escrita neste ML
- [x] Duas superficies fora da lista da REQ achadas, medidas e classificadas
- [x] O gate da wave trocado por um especifico do projeto

**Wave gates:**
```bash
grep -n "cfg\.titulo\|cfg\.subtitulo" src/build.mjs src/docx.mjs src/pdf.mjs
grep -rn "includes(':')" src/novo.mjs src/cap.mjs
```

## Wave 1 — Implementation
> Dependencies: Wave 0.
>
> 🔴 **Correcao de 2026-12-07, na execucao.** Esta wave declarava os dois MLs em
> paralelo, "nao compartilham arquivo nenhum". **Estava errado:** os dois mexem
> em `test/smoke.mjs`, e a regra de formato de roadmap deste repositorio diz que
> microlote que compartilha qualquer arquivo e sequencial. Executados em ordem —
> ML-1A, depois ML-1B — e **commitados juntos**, porque o teste de um nao se
> separa do teste do outro no mesmo arquivo. Codigo de producao, esse sim, nao
> se cruza: `templates/livro.yaml` e `src/build.mjs` no 1A, `src/docx.mjs` no 1B.

### ML-1A — a chave fica declarada, e o build a emite sob o H1
**Status:** ✅ Done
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
- [x] `bookfw init` cria `livro.yaml` em que a chave e descobrivel sem ler o codigo
- [x] com subtitulo, o manuscrito tem titulo, subtitulo e carimbo de revisao, nessa ordem
- [x] sem subtitulo, o manuscrito e byte a byte o de antes
- [x] o `build` **nao muda a saida** (a alternativa do "ou"): a linha a mais no manuscrito nao pede linha a mais no console

**Wave gates:**
```bash
npm run check
```

### ML-1B — o rosto e o metadado do DOCX levam o subtitulo
**Status:** ✅ Done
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
- [x] o rosto tem titulo, subtitulo e genero, nessa ordem e com tres corpos distintos
- [x] sem subtitulo, o rosto nao sobe e o DOCX sai identico ao de antes
- [x] o metadado `title` carrega os dois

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
**Status:** ✅ Done
**Files affected:** `docs/adr/ADR-2026-12-07-o-docx-recusa-nome-de-arquivo-acima-do-limite-de-caminho-do-windows.md`
**Actions:** executadas em 2026-12-07. A medicao contrariou a REQ nas duas
direcoes, e por isso virou ADR.

**1. O caso realista nao chega perto do limite.**

| | caracteres |
|---|---|
| subtitulo de referencia (`ninguem-nasce-santo`) | 70 |
| o caminho de hoje, em `o-casco/volumes/3/manuscrito/` | 73 |
| o mesmo com o subtitulo de 70 | 146 |
| limite classico | 260 |

Folga de 114 caracteres; a raiz poderia ter ~162 antes de bater.

**2. O limite nao reprova a escrita — a suposicao da REQ estava errada.**

```
mkdir ok em 171 chars
alvo: 280 chars (limite classico 260)
writeFileSync OK — tamanho 1
```

Com `LongPathsEnabled = 0`. O libuv prefixa o caminho na forma longa e passa
`MAX_PATH`. **Nao existe o "erro de sistema de arquivos" que a REQ mandou
tratar**: o comando sai 0.

**3. O arquivo que o Node escreve, o Windows do usuario nao abre.**

```
PowerShell enxergou: 280 chars
Get-Content FALHOU: ItemNotFoundException | Nao e possivel localizar o caminho
```

O `Get-ChildItem -Recurse` lista e o `Get-Content -LiteralPath` nao acha, com
mensagem que afirma que o caminho nao existe. 🔴 E atinge o proprio bookfw: o
`pdf.mjs:79` usa, por padrao no Windows, a automacao COM do Word, que e
consumidor Win32 — DOCX gerado com sucesso pode ser DOCX inconversivel.

**4. Decisao, na ADR-2026-12-07:** o `docx` **recusa** quando o caminho passaria
de 260, com o numero medido na mensagem. Nao trunca (quebraria o contrato de
identidade da ADR-2026-09-05) e nao avisa-e-escreve (entregaria arquivo que nao
abre). Mesma familia do `:`, que o repositorio ja recusa em vez de avisar.

**Acceptance criteria:**
- [x] os dois comprimentos medidos estao escritos, com o comando que os mediu
- [x] o erro do Windows esta reproduzido e citado, e nao suposto — e o achado e
      que **nao ha erro**, o que e pior
- [x] a decisao esta declarada, com ADR (`ADR-2026-12-07`)
- [x] o caso do `pdf` esta conferido: herda, pelo conversor Word por COM

**Wave gates:**
```bash
node -e "console.log(require('path').resolve('.').length)"
```

### ML-2B — o nome do arquivo carrega o subtitulo
**Status:** ✅ Done
**Files affected:** `src/docx.mjs`, `test/smoke.mjs`
**Actions:** executadas em 2026-12-07.

1. O nome passa a `<titulo> — <subtitulo> — revisao N.docx` quando ha subtitulo, e
   fica exatamente o de hoje quando nao ha, nas duas formas (com revisao e
   `versao de leitura`).
2. Guarda do dois-pontos **no campo novo**, com a mensagem das guardas que ja
   existiam, porque ele entra no nome e o NTFS o transforma em alternate data
   stream. O `titulo` continua sem guarda — residual declarado no ML-0A.
3. Guarda de caminho, pela ADR-2026-12-07: recusa acima de 260 caracteres, com
   o numero medido, dizendo que o Node escreveria e o Word nao abriria, e
   oferecendo as duas saidas.

**Acceptance criteria:**
- [x] dois volumes, mesmo titulo, subtitulos diferentes, nomes de arquivo diferentes
- [x] obra sem subtitulo mantem o nome de hoje, nas duas formas
- [x] o comportamento de caminho longo e o que o ML-2A declarou
- [x] subtitulo com `:` e recusado, e a mensagem diz por que

**Wave gates:**
```bash
npm run check
trackfw validate
```

## Wave 3 — Regressao na obra real
> Dependencies: Wave 2.

### ML-3A — os tres volumes de O Casco saem identicos
**Status:** ✅ Done
**Files affected:** nenhum, em nenhum repositorio
**Actions:** executadas em 2026-12-07.

🔴 **Rodado em COPIA, e nao na obra.** O `titulo` dos tres volumes mudou no
mesmo dia, pela DEC da capa, entao gerar dentro da obra criaria um par de
artefatos novo ao lado do da revisao 4 — e a regra da obra e um par por pasta.
As tres pastas foram copiadas para fora, sem os DOCX e PDF, e medidas la.

**1. Manuscrito, por hash (sem CR), contra o commitado:**

| Volume | Linha de base | Com o codigo novo |
|---|---|---|
| 1 | `bcbcc9dd6e042cf3` | `bcbcc9dd6e042cf3` |
| 2 | `0945df6e678e99e5` | `0945df6e678e99e5` |
| 3 | `110431131b4be5c5` | `110431131b4be5c5` |

Byte a byte iguais nos tres. A chave esta **ausente** nos tres `livro.yaml`,
que e exatamente o caso que esta medicao existe para cobrir.

**2. DOCX, por contagem de paragrafos do `word/document.xml`:**

| Volume | Total novo / velho | Rosto + front matter novo / velho |
|---|---|---|
| 1 | 1208 / 1208 | 434 / 434 |
| 2 | 988 / 988 | 988 / 988 |
| 3 | 1738 / 1738 | 429 / 429 |

Esta e a medicao que prova o criterio do ML-1B — "sem subtitulo o rosto nao
sobe" — com mais precisao que a contagem de paginas: um paragrafo vazio a mais
apareceria aqui mesmo sem virar pagina.

**3. Ponta a ponta, no vol. 3, o maior:** PDF pelo conversor Word, **160
paginas**, igual a revisao 4 da obra, com o sumario paginado na pagina 2. O
caminho do DOCX na copia tinha 174 caracteres, abaixo do limite, e a guarda nao
disparou — como tinha de ser.

**4. `bookfw validate` OK** nos tres volumes, com o codigo novo.

**Acceptance criteria:**
- [x] manuscrito dos tres com o mesmo hash de antes, descontado o fim de linha
- [x] o rosto nao cresceu: contagem de paragrafos identica nos tres
- [x] `validate` OK nos tres
- [x] nenhum commit na obra — e nenhum arquivo escrito nela
- [x] ~~DOCX e PDF com o mesmo nome~~ — **criterio corrigido**: o nome mudou, e
      nao por este roadmap. A DEC da capa, do mesmo dia, poe o subtitulo dentro
      do `titulo`, entao o nome legitimamente difere. O que se conferiu foi que
      o **formato** nao ganhou segmento: nenhum ` — ` a mais veio do codigo novo.

**Wave gates:**
```bash
npm run check
trackfw validate
```
