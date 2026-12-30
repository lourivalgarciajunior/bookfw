# Changelog

## 0.12.0 — 2026-12-30

### Novo

- **`idioma: en`, `es`, `fr` e `it` no `livro.yaml`** trocam os rótulos que o gerador
  imprime (sumário, índice, capítulo, parte) e a língua do DOCX. Sem a chave, o
  arquivo sai igual a antes. Idioma sem tabela é erro.
- **`bookfw publicar --formato capa-dura`** gera a capa da edição de capa dura
  6×9 do KDP, com as medidas da calculadora da loja: placas na lombada, dobra e
  margem do código de barras. Só sai quando pedida, de 75 a 550 páginas, e só
  tipográfica.

### Corrigido

- **O espaço inseparável do texto não é mais apagado** no DOCX nem na quebra de
  linha da capa. Em francês, `?`, `:` e `»` podiam cair sozinhos na linha seguinte.
- **`bookfw <comando> --help` mostra a ajuda** em vez de executar o comando.

## 0.11.0 — 2026-12-30

### Novo

- **`bookfw publicar`** gera ebook, miolo e capa do impresso em
  `manuscrito/publicacao/`, sem marca de revisão. O ebook leva sumário com links;
  o miolo sai em 6×9 ou A5 (`miolo:` no `livro.yaml`, ou `--miolo`); a lombada usa
  as páginas contadas no PDF. Capítulo com ressalva recusa a publicação.
- **`bookfw capa --formato impressao --paginas N`** calcula a lombada pelo número
  real de páginas, centraliza o título nela e grava a capa em PDF.
- **A quarta capa sai de `docs/quarta-capa.md`** quando esse arquivo existe, e da
  seção "Promessa ao leitor" do plano diretor quando não. O arquivo inteiro é o
  texto; vazio ou só com espaço conta como ausente. Parágrafos são preservados, e
  a saída do comando diz qual das duas fontes usou.

  A Promessa é o contrato que o gate cobra da obra; a contracapa é onde o leitor
  decide comprar. Com uma fonte só, a capa de *O Casco* saiu dizendo "Este livro
  promete um suspense em que…".

### Corrigido

- **A quarta capa deixa de ser cortada em silêncio.** O limite era
  `.slice(0, 18)` e passou a sair da geometria: quantas linhas cabem acima da
  faixa do código de barras — 14 na medida de hoje, não 18. O que não cabe é
  avisado com número, em vez de sumir.

  O aviso antigo (`versoInvadeCodigo`) media **depois** do mesmo corte, então
  descartava justamente as linhas que invadiriam e quase nunca disparava. Ele
  saiu: com o limite vindo da conta, o texto não alcança mais o código de barras.

Sem as opções novas, `docx` e `capa` geram o mesmo que antes.

## 0.10.5 — 2026-11-28

### Corrigido

- **O DOCX imprime os rótulos do gerador em português.** O que o leitor vê e
  não vem do manuscrito saía sem acento, e o rótulo do capítulo dizia "ato"
  numa obra dividida em Partes:
  - sob o título, "capítulo 01 · parte I" quando o plano diretor tem a tabela
    de Partes com linha para o ato; sem a linha, continua "ato N";
  - no rosto e no manuscrito do `build`, "Revisão N — data"; no rodapé,
    "revisão N";
  - o rosto não imprime mais o gênero de fábrica "a definir".

  O console, o nome do arquivo ("— revisao N.docx") e o `pdf` ficam como
  estavam. O gênero, o subtítulo e a nota da revisão são texto da obra e saem
  como o autor os escreveu.

Motivado por `pessoal/book/os-oito-modelos`, revisão 17: a leitura editorial
da obra inteira registrou os três rótulos no DOCX que vai a revisor técnico.

## 0.10.4 — 2026-11-24

### Corrigido

- **`cap renumber` deixa o `id:` das cenas com o número velho.** O comando
  renomeava o arquivo e reescrevia `numero` e `id` no frontmatter, mas o
  contrato de cena continuava `15.1`, `15.2` num capítulo que virou o 17. O
  `brief --cena` não achava a cena e entregava a primeira sem avisar, e o
  `cena add` continuava a sequência velha. Agora o prefixo do `id:` acompanha,
  só dentro dos blocos ```` ```cena ```` e só quando ele era o número velho:
  prosa, bloco de código comum, `# Titulo` e id em formato do autor
  (`abertura`, ou `7.1` num capítulo 5) ficam como estão. O comando diz
  quantos ids reescreveu.

### Novo

- **`validate` reprova id de cena que não bate com o capítulo.** Cena com id
  `<n>.<resto>` num capítulo cujo `numero` não é `<n>` é erro, com o prefixo
  esperado na mensagem. Id em outro formato não é cobrado.

Obra renumerada antes desta versão fica vermelha no `validate` até os ids
serem corrigidos à mão.

Motivado por `pessoal/book/verde-nao-e-prova`, revisão 40: a troca dos caps.
15, 16 e 17 passou no gate com os seis ids de cena na numeração antiga.

## 0.10.3 — 2026-11-23

### Corrigido

- **Linha `# ` de dentro de bloco de código some do manuscrito e do DOCX.** A
  limpeza da prosa (`prosaDe` e a prosa por cena) tirava `#`/`##` e comentário
  HTML do texto inteiro, inclusive de dentro da cerca. O comentário de um
  script de shell num bloco ```` ``` ```` saía como linha em branco. Agora o que
  está entre cercas (```` ``` ```` ou `~~~`) sai literal, com o mesmo
  reconhecimento de cerca do parser do DOCX. Fora da cerca nada muda: `#` do
  capítulo, `##` de cena e nota em comentário HTML continuam saindo.

Manuscrito e DOCX gerados antes desta versão continuam sem a linha até o
próximo `build`/`docx`.

Motivado por `pessoal/book/verde-nao-e-prova`, revisão 35: o comentário do gate
no cap. 4 e o do `confere-agendador.sh` no cap. 29 saíram em branco, com a
fonte certa.

## 0.10.2 — 2026-11-20

### Corrigido

- **`cap retitle` deixa o `# Titulo` do corpo com o título velho.** O comando
  renomeava o arquivo e reescrevia `id` e `titulo` no frontmatter, mas não o
  `#` que o template põe na abertura do corpo. Agora o `#` acompanha quando é a
  primeira linha não vazia do corpo e repete o título antigo. `#` que o autor
  mudou de propósito fica como está, e o comando avisa numa linha. `#` mais
  abaixo, na prosa ou em bloco de código, nunca é tocado. CRLF preservado.

Capítulo retitulado antes desta versão continua com o `#` velho: o conserto não
é retroativo.

Motivado por `pessoal/book/verde-nao-e-prova`: os caps. 1 e 30 ficaram com o
`#` antigo depois de retitulados, e o defeito só apareceu lendo o arquivo.

## 0.10.1 — 2026-11-18

### Corrigido

- **Subtítulo da prosa some do manuscrito e do DOCX.** `prosaDe` e a extração
  da prosa por cena apagavam todo título `#` a `######`. Agora saem só `#` e
  `##`, que o bookfw reemite — o título do capítulo e o cabeçalho de cena. Do
  `###` para baixo o título é do autor e sai no `build`, com o mesmo nível, e no
  `docx`, como parágrafo de título. A contagem de palavras passa a incluir o
  subtítulo. `##` escrito no meio da prosa continua sumindo: é o nível da cena.

Obra sem `###` na prosa produz build, docx, validate e status idênticos aos da
0.10.0.

Motivado por `pessoal/book/os-oito-modelos`: quatro subtítulos dos caps. 15,
16 e 19 faltavam no DOCX da revisão 11, e só a revisão editorial percebeu.

## 0.10.0 — 2026-09-20

### Adicionado

- **Fragmentos** (`docs/fragmentos/`). Documento sem narrador entre capítulos —
  relatório, log, memorando, transcrição. Um arquivo por fragmento, com `id`,
  `depois_do_capitulo`, `tipo` e `promessas`. `build` e `docx` intercalam depois
  do capítulo declarado e dizem quantos emitiram; no DOCX sai em página própria,
  título em itálico e corpo um ponto menor. Fragmento apontando para capítulo
  abaixo do corte não sai.
- **Gate dos fragmentos.** O `validate` reprova `id` ausente ou duplicado,
  posição ausente, não numérica ou apontando para capítulo que não existe,
  promessa fora do plano diretor, e campo `paga` — fragmento planta fio e não
  fecha. Promessa declarada em fragmento conta como plantada na regra de
  Chekhov.
- **`status` conta fragmentos** no cabeçalho e soma as palavras deles na linha
  final. O autor lia 52.366 palavras numa obra que saía com 55.100; a diferença
  eram os doze documentos que ninguém somava.

Obra sem `docs/fragmentos/` produz build, docx, validate e status idênticos aos
da 0.9.0.

Motivado por `pessoal/book/sartre-exe` (38 capítulos, 12 fragmentos): o DOCX da
revisão 2 só saiu completo por injeção manual dos fragmentos nos capítulos,
revertida em seguida com `git checkout`.

## 0.9.0 — 2026-09-18

### Adicionado

- **Referencia biblica em italico e corpo menor.** Com `referencia_biblica:
  romano|arabico` no `livro.yaml`, a referencia entre parenteses
  (`(Mateus 20,3-4)`) sai em italico, no corpo de `referencia_biblica_corpo`
  (padrao 9 pt). E reconhecida pela lista de livros da Biblia.
- **Gate da referencia sem livro.** Com a mesma chave, o `validate` reprova
  "(20,3-4)" e, no modo `romano`, o livro numerado em algarismo ("1
  Corintios"). Na obra que motivou a mudanca, 143 de 238 referencias estavam
  sem livro.
- **Sumario** (`sumario: sim`): pagina propria, com campo TOC sobre entradas
  TC — Parte no nivel 1 e capitulo no nivel 2.
- **Indice de nomes** (`indice: personagens`, `indice_excluir`): marca XE para
  cada ficha do canon declarada na cena, e pagina final com campo INDEX. O
  apelido so vale na cena que declara a ficha, o que resolve homonimos. Sem
  nenhum nome encontrado, nao ha pagina de indice, e o comando avisa.
- **Pagina final** (`docs/pagina-final.md`): titulo e linhas a direita, no pe
  de uma pagina propria depois do ultimo capitulo.
- **`bookfw pdf` com Word atualiza sumario e indice** antes de exportar, e
  avisa quando outro conversor pode deixa-los sem numero.

### Corrigido

- **Pagina em branco na versao de leitura.** A quebra era um paragrafo proprio,
  e deixava pagina vazia antes de cada divisor de Parte e depois de capitulo
  que terminava rente ao pe. Eram quatro paginas no PDF de 107 da revisao 2 de
  `ninguem-nasce-santo`. Agora a pagina nova e `pageBreakBefore` do primeiro
  paragrafo.
- **O Word fica aberto depois do `bookfw pdf`.** Depois de atualizar campos,
  o `Quit` sem argumento deixava o Word escondido, esperando resposta para
  salvar. Agora ele sai sem salvar.

## 0.8.0 — 2026-09-13

### Adicionado

- **`bookfw pdf` gera o PDF de cada DOCX de revisao.** Todo
  `<titulo> — revisao N.docx` de `manuscrito/` vira `<titulo> — revisao N.pdf`
  ao lado. Pedido do autor para a obra `ninguem-nasce-santo`, que tinha as
  revisoes 1 e 2 so em DOCX.
- **O PDF sai do DOCX, e nao do manuscrito.** O DOCX e a versao de leitura
  aprovada, e a revisao antiga so existe como arquivo: gerar da prosa atual
  entregaria a revisao nova com o nome da velha.
- **Conversor externo, sem dependencia nova.** `--conversor` ou
  `BOOKFW_PDF_CONVERSOR`, depois LibreOffice (`soffice`), depois Microsoft Word
  por COM no Windows. Conversor proprio e qualquer executavel que receba
  `<entrada.docx> <saida.pdf>`. Medido na maquina do autor: Word 16 presente,
  LibreOffice e pandoc ausentes.
- `--revisao N` converte uma so; PDF mais novo que o DOCX e pulado; `--forcar`
  reconverte. A trava do Word (`~$`) fica fora.
- **So conta o PDF que nasceu ou mudou nesta execucao e comeca com `%PDF`.** O
  modo de falha que isto evita e o conversor que nao faz nada e deixa um PDF
  antigo passar por novo.
- Nenhum caminho passa por shell: `spawnSync` com lista de argumentos, e o lote
  do Word vai por variavel de ambiente em JSON com o script em
  `-EncodedCommand`. O Word abre somente leitura e fecha em `finally`.
- Decisao em `ADR-2026-09-13-pdf-da-obra-sai-da-conversao-do-docx-de-cada-revisao-por-conversor-externo-detectado`.

## 0.7.2 — 2026-09-13

### Corrigido

- **O subtitulo da capa saia numa linha so e vazava.** O titulo ja passava pela
  quebra por estimativa e cedia o corpo para caber; o subtitulo ia inteiro num
  `<text>`, com corpo fixo em 34% do titulo, sem quebra, sem reducao e sem
  aviso. Medido na obra `ninguem-nasce-santo`, subtitulo "o que Maria, José,
  Pedro, Paulo e outros fizeram quando a vida apertou" (70 caracteres): no
  `ebook` a linha estimada tinha ~2290px contra 1280px uteis e saiu cortada nas
  duas bordas; na `impressao` atravessou a lombada e cobriu o titulo dela; o
  comando saiu 0. A capa so foi salva porque os PNGs foram abertos antes da
  entrega, e os SVGs tiveram de ser corrigidos a mao.
- **Agora o subtitulo passa pela mesma quebra do titulo**, na largura util do
  formato, um `<text>` por linha, com entrelinha de 1,4 corpo. O corpo cede 6%
  por passo, ate 2,5% da largura, quando o bloco nao cabe entre o fim do titulo
  e o fio inferior (72% da altura), passa de tres linhas ou tem palavra mais
  larga que a util. O caso real sai em duas linhas no corpo original.
- **O comando avisa.** `subtitulo em N linhas — a largura e estimada, nao medida
  na fonte; confira o SVG` quando quebra ou reduz, e `subtitulo longo demais`
  em amarelo quando nem no piso cabe. O codigo de saida nao muda.
- **Capa aprovada nao muda.** Subtitulo curto e capa sem subtitulo saem byte a
  byte iguais ao 0.7.1 nos tres formatos, conferido contra SVGs gerados da
  versao anterior. Arte, veu, lombada e quarta capa nao foram tocados.
- A largura continua estimada (0.52 em por glifo), como a do titulo: residual ja
  declarado em `ADR-2026-08-31-capa-como-svg-governado-pela-obra-com-resvg-como-dependencia-opcional`.

## 0.7.1 — 2026-09-09

### Adicionado

- **O gate passa a ver que os dois orcamentos do capitulo discordam.** O
  frontmatter tem `palavras_alvo` e cada bloco de cena tem o seu. Eram
  independentes, ninguem conferia um contra o outro, e a faixa de "fora do
  alvo" media a prosa contra um numero que as cenas do proprio arquivo
  desmentiam. `validate` agora avisa quando a soma das cenas se afasta mais de
  10% do alvo do capitulo, dizendo os dois numeros, e o `status` marca a linha
  do capitulo com `alvo ?`.
- **A folga saiu da medida, nao do gosto.** Nas tres obras reais em 2026-09-08:
  `metamorfose` e `cris-e-cristina` ficam em 1,00, com maximo de 1,033;
  `os-oito-modelos` tem 22 dos 23 capitulos acima de 10%, mediana 1,54 e maximo
  1,96. Nenhuma folga entre 5% e 25% produz falso positivo nas obras sas — o
  que a folga escolhe e sensibilidade, e 10% e cerca de tres vezes a maior
  divergencia ja vista numa obra sa.
- Nao e defeito do formato: e defasagem de uma obra so. A DEC daquele livro
  reescreveu os alvos de capitulo um a um e deixou os das cenas onde estavam.
  Ninguem notou por quatro dias, e o custo apareceu quando uma revisao mandou
  encolher um capitulo que nunca esteve inchado.
- **E aviso, e o gate nao escolhe lado.** Qual dos dois numeros cede e do
  autor, como ja acontece entre kanban e sumario. A faixa da prosa continua
  medindo contra o alvo do capitulo: trocar a base em silencio esconderia
  justamente a divergencia que esta regra existe para mostrar.
- Decisao em `ADR-2026-09-08-o-gate-avisa-quando-os-alvos-de-cena-e-o-alvo-do-capitulo-divergem-e-nao-escolhe-lado`.

## 0.7.0 — 2026-09-08

### Corrigido

- **O `docx` imprimia o marcador de markdown em vez de aplicar a formatacao.** O
  bloco inteiro ia para um `TextRun` so, com `bloco.replace(/\n/g, ' ')`, e nada
  interpretava markdown. Medido no arquivo que foi para um revisor tecnico
  externo, `Os Oito Modelos da Reforma Tributaria — revisao 2.docx`: **970**
  asteriscos de negrito a vista (485 pares), **108** de italico, **26** crases,
  **17** linhas de tabela em tubos, **16** de lista em hifen — e **zero**
  `<w:b/>`, zero `<w:tbl>`. O revisor apagou varios a mao antes de devolver.
- **A citacao perdia o marcador so da primeira linha.** Trocar a quebra por
  espaco juntava o hard-wrap com o `>` das linhas de continuacao no meio da
  frase. Agora o marcador sai de todas as linhas, e so entao elas se juntam.
- O front matter e o apendice sofriam da mesma linha: o apendice de "Os Oito
  Modelos", que e feito de tabela e de lista, saia como paragrafo justificado de
  tubos. As tres chamadas passam pelo mesmo renderizador.

### Adicionado

- **`src/markdown.mjs`** — o markdown lido como estrutura, sem OOXML e sem
  dependencia nova. `trechos()` para negrito, italico e codigo; `blocos()` para
  paragrafo, citacao, lista, numerada, codigo cercado, tabela, titulo e
  separador. Puro, entao o smoke o cobre mesmo sem o pacote `docx` instalado.
- No papel: codigo em fonte monoespacada, citacao com recuo dos dois lados e
  corpo menor, lista com marca e recuo pendente, tabela como `<w:tbl>` com
  cabecalho em negrito, e bloco cercado com as quebras e os espacos preservados.
  O separador `* * *` continua virando `❧`.
- A varredura por linha substitui o corte por linha em branco: bloco de codigo
  cercado tem linha em branco dentro, e o corte antigo o partia no meio.

### Verificado

- As duas obras reais regeradas da MESMA fonte, com o codigo anterior e com o
  novo: marcador remanescente **zero** nas duas, com 544 `<w:b/>`, 56 `<w:i/>`,
  25 trechos monoespacados e 17 tabelas em "Os Oito Modelos". Os 3 tubos que
  sobram sao o desenho do diagrama ASCII do capitulo 10, e as tres corridas
  estao em Consolas. A sequencia de palavras do DOCX e **identica** antes e
  depois nas duas — 38.257 e 22.209 palavras —, entao a marcacao virou
  formatacao sem comer nenhum caractere do autor.
- O smoke confere os dois lados: marcador ausente **e** formatacao presente no
  trecho que o autor marcou. So o primeiro passaria com um `replace` que apaga o
  marcador e entrega o texto sem enfase.

### Empacotamento

- **Licenca MIT.** O `package.json` dizia `UNLICENSED`, que no registry publico
  significa "ninguem pode usar isto" — e o README ja documentava
  `npm install -g bookfw`. Agora ha `LICENSE` no repositorio e no tarball.
- `repository`, `bugs`, `homepage` e `keywords` no manifesto: sem eles a pagina
  do pacote no npm nao tem como apontar para o codigo.
- **`.github/workflows/publish.yml`** — publicacao por release do GitHub, com
  publicacao confiavel via OIDC: sem token guardado, sem secret para rotacionar
  e sem OTP no meio. Reprova quando a tag nao casa com a `version`, quando a
  versao ja existe no registry, ou quando o gate falha.

### Tambem nesta versao, de outra mudanca

- Tres casos de promessa no plano diretor casavam por string crua com `\n`, e no
  Windows o PD nasce com CRLF: o `replace` nao acontecia e o teste media um PD
  nunca editado. Corrigido em mudanca propria, por ser bug de teste e nao do
  `docx` — sem ela `npm test` estava vermelho antes desta versao.

## 0.6.1 — 2026-09-08

### Corrigido

- **O contrato de cena parava de perder texto em silencio.** `yamlRaso` lia
  chave e valor linha a linha e descartava calado tudo o que nao casasse
  `chave:`. Quebrar uma linha longa em duas apagava a segunda: o campo ficava
  pela metade, `bookfw validate` continuava verde e `bookfw status` contava as
  cenas normalmente. Ninguem era avisado.
- O formato empurrava para o defeito, e e isso que fazia dele armadilha e nao
  aspereza. Os capitulos sao quebrados em 79 colunas e as linhas de contrato de
  cena das obras reais chegam a **114** — quebrar a linha e o movimento natural
  de quem edita o arquivo, e era ele que destruia o dado. Apareceu assim: uma
  agente escrevendo o capitulo 4 de "Os Oito Modelos" quebrou a `virada` de uma
  cena, perdeu metade do valor, e so descobriu porque foi reler o arquivo.
- Agora **a continuacao dobra** na chave escalar anterior, indentada ou nao, e
  chave declarada sem valor seguida de texto vira escalar em vez de lista
  vazia. Lista em bloco, lista em linha `[a, b]`, aspas e comentario seguem
  como estavam.
- E **o que nao da para dobrar reprova**: linha solta sem chave anterior, ou
  logo depois de uma lista ja iniciada, vira erro no `bookfw validate`, com o
  arquivo, a linha e o texto que estava se perdendo. Em ferramenta de
  governanca, o custo de recusar barulhento e sempre menor que o de aceitar em
  silencio — um erro que aparece custa uma correcao; um dado que some custa a
  confianca em tudo o que a ferramenta afirma depois.
- Decisao em `ADR-2026-09-08-o-contrato-de-cena-dobra-a-linha-de-continuacao-e-o-que-nao-dobra-reprova-no-gate-em-vez-de-sumir`.
- Varredura nas tres obras reais no dia da correcao: nenhuma linha perdida, e
  contagem de capitulos, cenas e palavras identica antes e depois.
## 0.6.0 — 2026-09-05

### Adicionado

- **O divisor de Parte, derivado do plano diretor.** O `ato:` do capitulo dizia a
  que Parte ele pertence e o PD dizia o nome dela, e as duas coisas nunca se
  encontravam: "Os Oito Modelos" anuncia quatro Partes no capitulo 1, declara as
  quatro no PD, tem `ato` nos 23 capitulos — e o manuscrito saia com ZERO
  divisores. Agora `build` emite `## Parte I — <titulo>` e `docx` emite uma
  pagina propria, quando o ato muda. As duas saidas dizem quantas Partes
  emitiram.
- Casamento por algarismo romano no inicio da celula; sem romano em nenhuma
  linha, pela ordem. Ato sem linha na tabela **nao inventa titulo**: fica sem
  divisor e o `build` avisa. Obra sem tabela de Partes ou sem `ato` segue igual.

### Corrigido

- **A tabela de Partes e achada pelo CABECALHO DA COLUNA, nao pela secao.** A
  primeira versao procurava a secao `## Estrutura` — e o proprio template de
  plano diretor ja traz uma, com coluna `Ato` e celulas `1`, `2a`, `2b`, `3`.
  O resultado era um divisor chamado "Parte II — 2a" em toda obra recem-criada.
  O smoke pegou antes de sair. Coluna `Parte` e a declaracao de que aquela
  tabela nomeia Partes; coluna `Ato` nao e.

## 0.5.0 — 2026-09-05

### Adicionado

- **`bookfw revisao "o que mudou"` — a historia de leitura da obra.** Um livro
  vai a leitores externos varias vezes antes de fechar, e o DOCX saia sempre com
  o mesmo nome: "Os Oito Modelos" foi ao revisor duas vezes em tres dias e ele
  nao tinha como saber qual arquivo era qual. O comando registra uma revisao em
  `docs/revisoes.md` — numero sequencial, data, capitulos por estado, palavras,
  capitulos com ressalva, commit curto quando ha git, e a nota do autor, que e
  obrigatoria. O registro e append-only e o proximo numero e o maior existente
  mais um, entao linha apagada a mao nao faz duas revisoes colidirem.
- **Quem le o registro carimba.** `status` mostra a revisao corrente ou avisa
  que nao ha; `build` escreve `_Revisao N — data_` sob o titulo; `docx` poe
  revisao e nota no rosto, o numero no rodape, e o arquivo passa a chamar-se
  `<titulo> — revisao N.docx`; `context` lista o registro. Sem revisao, `build`
  e `docx` AVISAM e seguem — rascunho para uso proprio nao exige cerimonia.
- O que nao e, de proposito: nao e versao semantica, nao e tag de git, nao mora
  no `livro.yaml` (invariante por decisao de obra). ADR de 2026-09-05.

## 0.4.4 — 2026-09-02

Tres defeitos achados compondo a capa de "Os Oito Modelos da Reforma
Tributaria" — o primeiro livro de nao-ficcao a passar pelo comando. Nenhum
deles aparecia na `metamorfose`, que tem titulo de uma palavra e genero de uma
palavra.

### Corrigido

- **Titulo longo crescia por cima da arte.** O corpo era fixo em 11.5% da
  largura e o bloco descia sem limite: o titulo saiu em quatro linhas sobre a
  imagem. Titulo longo e a norma em nao-ficcao, nao a excecao. Agora o corpo
  cede ate o bloco caber na faixa dele, a saida diz quando reduziu, e avisa
  quando nem no corpo minimo cabe — em vez de disfarcar.
- **A paleta errava o genero por uma letra.** `nao-ficcao tecnica` nao contem
  `tecnico`, entao o livro tecnico saia com o dourado do padrao em vez do azul.
  O casamento passou a ser pelo radical, e vale tambem para `memorias`,
  `romances` e `historias`.
- **Markdown ia impresso na quarta capa.** O texto vem do plano diretor, que usa
  negrito: a contracapa saiu com `**o que a transicao quebra no sistema**`
  literal, asterisco e tudo. Negrito, italico, codigo, titulo e citacao agora
  saem da marcacao e ficam so com o texto.

## 0.4.3 — 2026-09-02

### Adicionado

- **`capa_escurecer` no `livro.yaml`.** A calibragem do veu e da OBRA, nao da
  linha de comando. Sem lugar para grava-la, os arquivos compostos deixavam de
  ser regeneraveis: quem clonasse o repositorio e rodasse `bookfw capa` receberia
  os 42% de padrao e uma capa diferente da que o autor aprovou — o que impede
  trata-los como derivados e mante-los fora do git. Medido na `metamorfose`: com
  a chave gravada, a capa regenera com o mesmo hash sem nenhum flag.
  `--escurecer` continua valendo e tem precedencia; a saida diz de onde a
  calibragem veio, e valor invalido aponta a fonte certa.

## 0.4.2 — 2026-08-31

### Corrigido

- **O veu escuro sobre a arte deixou de ser fixo.** A composicao aplicava 42% de
  escurecimento sobre a arte para o titulo ler — calibragem certa para foto
  clara, e mortal para arte que ja nasce escura. Achado compondo a capa real da
  `metamorfose`: uma arte vetorial de linha teve a linha quase apagada, e num
  segundo conceito o escurecimento matou justamente o branco, que era o conceito
  inteiro. Agora `--escurecer` vai de 0 a 1, com 0.42 de padrao, e a saida diz
  quanto foi aplicado. Quem sabe quanto a arte aguenta e quem olha a capa.

## 0.4.1 — 2026-08-31

O bloco de metrica fechava com uma linha de "palavras marcantes". Medida na
`metamorfose`, ela entregava **dez palavras funcionais em doze**:

> estava, corpo, ainda, apenas, tinha, algo, cada, talvez, houve, naquele, vida, havia

O reparo que o sintoma sugere — ampliar a lista de palavras vazias — ataca o
lugar errado. **Frequencia bruta em portugues devolve palavra funcional por
construcao**, e nao ha lista de exclusao que resolva isso sem virar um dicionario
mantido a mao. O bloco entra em todo briefing de cena e, desde a 0.4.0, no
briefing de capa, onde deveria dizer de que a obra e feita para quem vai
desenhar. Ver ADR-2026-08-31 sobre lexico do style card.

### Corrigido

- **Duas listas em vez de uma.** *Lexico da obra* — substantivo, adjetivo e verbo
  recorrentes, depois de descontadas as palavras funcionais de portugues. Na
  `metamorfose` passa a ser `corpo, vida, consciencia, momento, casulo,
  fevereiro, forca, lado, tempo, lagarta, limite, sentido, mundo`. Casulo,
  lagarta, consciencia e limite sao a obra.
- **Tique de voz reportado com taxa.** `apenas`, `talvez` e `ainda` nao eram
  ruido: sao a hesitacao caracteristica do autor. Sair do lexico de conteudo nao
  e ser descartado — e ser reportado no lugar certo, com a unidade certa
  (`ainda 5.5, apenas 5.2, talvez 3.5` por mil palavras). Adverbio em `-mente`
  entra junto, exigindo quatro caracteres antes do sufixo: sem isso o
  substantivo `mente`, que na `metamorfose` e palavra da obra, virava tique.
- **Plural e singular contam junto**, e so quando as duas formas ja aparecem no
  texto — assim `mes` nunca vira `me`. Genero **nao** e dobrado: `silenciosa`
  contra `silencioso` pode ser escolha, e fundir apagaria a escolha.
- **Amostra abaixo de 1000 palavras e declarada**, no bloco e na saida do
  comando. `o-arquivo` tem 92 palavras em `samples/` e imprimia `sempre 54.3 por
  mil` com a mesma cara de autoridade que tem sobre 3433 palavras. Metrica sobre
  amostra insuficiente e pior que metrica ausente, porque parece medida.
- **`bookfw capa brief` acompanha o rotulo novo** e continua lendo o antigo. Esse
  bloco e lido por regex: trocar o rotulo sem o leitor acompanhar esvaziaria o
  briefing de capa sem erro nenhum.

### Residual declarado

Sem etiquetagem morfologica, verbo flexionado sobra no lexico de conteudo
(`parecia`). A lista de funcionais e so de portugues. A saida natural, se a
aproximacao nao bastar, esta registrada na ADR: TF-IDF contra corpus de
referencia — rejeitado agora por peso e manutencao.

## 0.4.0 — 2026-08-31

O fluxo terminava no DOCX de leitura. Entre o manuscrito pronto e o livro
publicado faltava a capa — o unico artefato que precisa de uma coisa que um CLI
Node de zero dependencia nao tem e nao vai ter: arte rasterizada. A resposta e a
mesma que o `brief` deu para a escrita: capa e um problema de briefing antes de
ser um problema de desenho. Ver ADR-2026-08-31 sobre capa como SVG governado.

### Adicionado

- **`bookfw capa brief`** — monta o pacote que vai para o gerador de imagem ou
  para o ilustrador, derivado do que ja esta governado: premissa, tema, promessa
  ao leitor, promessas numeradas, lugares do canon, lexico medido pelo `style` e
  a secao "Nao vai ter" do plano diretor. **Cada bloco aponta a origem**, para
  que linha errada se corrija na fonte e nao no briefing — senao a proxima
  geracao reescreve o conserto. Sai com um bloco de prompt pronto para colar e
  um bloco do que nao deve aparecer na arte.
- **`bookfw capa`** — compoe. Havendo `capa/arte.(png|jpg|webp)`, a arte e
  embutida **em data URI**, nunca por caminho relativo: SVG com `href="capa/..."`
  abre na maquina do autor e quebra em qualquer outra, inclusive na da grafica.
  Sem arte, a capa sai **tipografica**, com paleta derivada do genero — capa
  legitima, e o que desbloqueia o livro pronto sem ilustracao. `--tipografica`
  forca essa forma mesmo havendo arte.
- **Quatro formatos**, por `--formato`: `ebook` (1600x2560, padrao),
  `impressao` (capa espalhada 6x9 com sangria e lombada), `miniatura` e `svg`.
  **O SVG sai em todo formato**, nao so no ebook: e a fonte da verdade, e a capa
  de impressao e justamente a que mais precisa de ajuste fino.
- **Quarta capa com texto**, tirada da promessa ao leitor do plano diretor. Capa
  espalhada com verso em branco nao e entregavel.
- **Lombada calculada**, nao estimada de olho: paginas do corte x espessura do
  papel branco KDP. O comando declara quantas paginas assumiu.
- **`@resvg/resvg-js` como dependencia opcional**, no padrao do `docx`. Sem ele o
  comando entrega o SVG, avisa e diz o que instalar — degrada, nao quebra.
- **O gate enxerga a capa**: obra com capitulo em `pronto` e sem capa recebe
  aviso, nunca erro. So cobra depois do primeiro capitulo fechado — avisar antes
  da hora treina o autor a ignorar aviso.

### Residual declarado

A largura do titulo e estimada por media de glifo, nao medida na fonte real:
titulo no limite pode precisar de ajuste manual, e o comando avisa quando
quebrou em mais de uma linha em vez de esconder a estimativa. Tratamento de
imagem — filtro, mascara, sombra composta — fica fora: para isso existe o SVG.

## 0.3.0 — 2026-08-31

Blocos 4 e 5 da auditoria: o atrito diario do kanban, e a disciplina que o
bookfw cobrava das obras e nao cobrava de si.

### Adicionado

- **`cap move` aceita lista e faixa**: `bookfw cap move 8..12 pronto`,
  `bookfw cap move 1,5,9 revisao`. Fechar os dez capitulos em revisao de
  `metamorfose` eram dez comandos. Em lote, a guarda do `pronto` e conferida
  **antes** de mover qualquer um — um capitulo fechado no meio da faixa recusa o
  lote inteiro em vez de deixar metade movida.
- **`bookfw cap renumber <cap> <n>`** — troca o numero mexendo em nome de
  arquivo, `id` e `numero` do frontmatter ao mesmo tempo. Recusa numero ja
  ocupado: renumerar por cima trocaria dois textos de lugar sem dizer.
- **`bookfw cap retitle <cap> "Titulo"`** — troca o titulo e leva junto o slug do
  nome do arquivo e do `id`. Ate aqui, mudar o titulo no frontmatter deixava o
  arquivo preso ao nome antigo para sempre.
- **`npm run lint`** (`tools/lint.mjs`, zero dependencia) — sete regras, cada uma
  nascida de coisa que ja quebrou: template que nenhum comando le, placeholder
  que nada preenche, comando fora da ajuda, versao sem entrada no changelog,
  arquivo que o npm nao empacota, modulo orfao em `src/`, comando ausente do
  README. `npm run check` roda lint e smoke.
- **CI no GitHub Actions**, em Linux e Windows. O autor escreve no Windows e os
  bugs de CRLF e de nome de arquivo so aparecem la — o `cap renumber` recusou
  todo capitulo do disco por procurar `---
` num arquivo com `---

`.

### Corrigido

- **`CHANGELOG.md` nao ia no pacote.** Quem instalasse do registry nao tinha como
  saber o que mudou. Agora esta no `files`, e o lint cobra.

## 0.2.1 — 2026-08-31

Bloco 3 da auditoria: o sumario era governanca decorativa. O gate conferia que
o arquivo existia e nunca abria; o `context`, que existe para um agente retomar
a obra sem contexto nenhum, saia sem o outline. Os dois artefatos que o `init`
cria e ninguem lia — `cronologia.md` e `regras.md` — entram junto.

### Adicionado

- **O gate le a tabela do sumario e compara com o kanban**, nos dois sentidos:
  capitulo escrito que nao esta no sumario, e capitulo planejado que nunca foi
  materializado. Tambem acusa titulo que divergiu do outline. Sao **avisos**,
  nao erros: escrever e iterativo, e quem decide qual dos dois lados corrigir e
  o autor — o gate so tira a divergencia do silencio.
- **`bookfw context` passa a carregar sumario, cronologia, regras do mundo e o
  placar de promessas** (plantada / paga / nao plantada). Era o dump "para LLM"
  sem o documento que diz o que vem a seguir.

### Nota sobre lacuna de numeracao

Nao existe checagem de buraco na numeracao, e e deliberado: em `metamorfose` os
numeros 13 a 19 estao livres de proposito e documentados no sumario. Buraco so
significa alguma coisa **contra o plano** — e essa comparacao a checagem nova ja
faz. Um aviso de lacuna solto seria ruido em toda obra que corta capitulo.

Medido nas duas obras: `metamorfose` fica sem nenhum aviso novo (17 capitulos,
17 linhas de sumario, vao intencional respeitado); `o-arquivo` ganha quatro
avisos verdadeiros — os capitulos 07, 14, 25 e 26 foram escritos com o sumario
parado em tres linhas.

## 0.2.0 — 2026-08-31

A exportacao de DOCX vivia fora do CLI, copiada em quatro projetos de livro
como `tools/gerar-docx.mjs`. O cabecalho do proprio arquivo dizia "Generico:
nada aqui e especifico de uma obra" — e mesmo assim eram quatro copias. Elas
divergiram: tres correcoes existiam so em um dos livros. Esta versao traz o
gerador para dentro.

### Adicionado

- **`bookfw docx [--desde <estado>]`** — a versao de leitura do manuscrito:
  miolo A5, serifado, rosto, rodape numerado, sem marcacao de trabalho. Le o
  mesmo corte do `build`, direto do kanban.
- **Carimbo de ressalva com texto configuravel.** Capitulo com `verificar:`
  preenchido abre com uma ressalva em italico, e o texto sai de
  `ressalva_verificar` no `livro.yaml` — memoria e livro tecnico nao ressalvam
  com as mesmas palavras. Sem a chave, o padrao continua *Fatos ainda nao
  verificados pelo autor*. `origem: ESPECIME` tem precedencia.
- **`docs/apendice.md`** — renderizado no fim do livro, uma pagina por secao
  `## `, com o mesmo tratamento de `docs/front-matter.md`. Lugar para o que e
  do produto e nao e capitulo: lista de pendencias, glossario, fontes.
- **`docx` como `optionalDependencies`.** O nucleo do bookfw continua sem
  dependencia nenhuma; sem o pacote, so este comando falha, com mensagem que
  nomeia o que instalar. Resolve tambem a partir do `node_modules` da obra,
  para o CLI linkado enxergar o pacote que ja estava la.

### Corrigido

- **Capitulo com `verificar:` em lista em bloco saia sem carimbo.** A copia
  usava um parser de YAML proprio cuja regex exigia valor na mesma linha, entao
  `verificar:` seguido de itens indentados nunca era capturado. O capitulo
  chegava ao papel com a mesma cara de um capitulo conferido — que e
  exatamente o contrario do que o carimbo existe para fazer. O comando novo
  usa o `yamlRaso` do nucleo, que entende as duas formas.
- **Frontmatter perdido em silencio.** O gerador copiado relia o `.md` do
  manuscrito e recasava capitulo por numero, com regex sobre o cabecalho. Um
  cabecalho fora do formato e o capitulo saia sem ato e sem ressalva, sem erro
  e sem aviso. `build` e `docx` agora leem o kanban pela mesma funcao
  (`selecao`), e o casamento por numero deixou de existir.

### Mudado

- `bookfw build` terminava apontando para "o agente book-hermes" para DOCX e
  EPUB. Agora aponta para `bookfw docx`, que existe.

## 0.1.4 — 2026-08-31

O gate cobrava artefato que o CLI nao sabia produzir. Ficha de canon, cena a
partir da segunda e capitulo do sumario nasciam na mao — e ficha e cena sao
exatamente o que o `validate` reprova com **erro**. Esta versao fecha o
circuito: o gate agora nomeia o comando que resolve o que ele acabou de apontar.

### Adicionado

- **`bookfw canon new personagem|lugar "Nome"`** — cria a ficha a partir dos
  templates `personagem.md` e `lugar.md`, que existiam no disco e nenhum comando
  usava. Aceita `--apelidos`, `--papel`, `--resumo`, `--tipo`, e **recusa nome ou
  apelido que ja esteja no canon**, inclusive entre personagem e lugar: a cena
  declara os dois no mesmo espaco de nomes, e duas fichas do mesmo sujeito
  divergem em silencio.
- **`bookfw cena add <cap>`** — acrescenta contrato de cena ao capitulo. O id
  segue o esquema que o capitulo ja usa (`6.1` -> `6.2`, `6.A` -> `6.B`), aceita
  os campos por flag, avisa qual personagem ainda nao tem ficha e diz quais dos
  tres campos obrigatorios ficaram em branco. Mesma guarda do `cap move`:
  capitulo em `pronto` exige `--forcar`.
- **`bookfw sum --materializar`** — cria no kanban os capitulos da tabela do
  sumario. Eram 17 e 24 `cap new` digitados nas duas obras reais. Idempotente:
  capitulo que ja existe e pulado, entao rodar de novo depois de acrescentar
  linha so cria o que falta. `--simular` mostra sem escrever.

### Corrigido

- **Mensagem do gate passou a dar o comando.** `personagem "X" nao existe no
  canon` virou `rode: bookfw canon new personagem "X"`; o mesmo para lugar e
  para capitulo sem contrato de cena.

### Nota de leitura do sumario

A tabela e lida **por nome de coluna**, nao por posicao — as duas obras reais
tem colunas finais diferentes (`Palavras`, `Fonte`) — e so o bloco **contiguo**
de linhas com barra conta como tabela. Varrer o arquivo inteiro atras de linha
com barra misturava a tabela de capitulos com as outras do sumario: em
`o-arquivo`, "a mesma pergunta da pagina 1" virava um capitulo 1 fantasma e o
vao `04–06` virava um capitulo 406. Linha que nao vira capitulo e **reportada
como ignorada**, com o motivo, em vez de sumir.

## 0.1.3 — 2026-08-31

Quatro bugs achados na auditoria depois de escrever a primeira obra completa.
Tres deles faziam o gate mentir; um perdia texto. Cada um saiu com teste de
regressao — a suite nova, rodada contra o codigo da 0.1.2, reprova em oito
asserçoes e passa em todas as outras.

### Corrigido

- **Cabecalho no meio do capitulo cortava a prosa fora do manuscrito.** A prosa
  de uma cena era lida ate o proximo `## `, entao qualquer cabecalho escrito no
  meio do capitulo engolia o resto — em silencio. Pior: o `status` contava o
  texto inteiro e o `build` costurava so a primeira metade, de modo que a
  contagem confirmava um manuscrito que nao existia. Agora a prosa vai de um
  contrato de cena ao contrato seguinte, e nota de trabalho fica em comentario
  HTML, que sai dos dois.
- **Promessa com crase no texto sumia do gate.** Um filtro que existia para
  ignorar o exemplo do template descartava a linha inteira ao ver um acento
  grave. Promessa escrita como ``- P1 — o `arquivo` que nao apaga`` nao era
  cobrada, e a obra podia fechar com fio solto recebendo OK. Agora so bloco
  cercado e ignorado; crase no meio do texto e texto.
- **Plano diretor revisado era ignorado.** `promessas`, `status`, `context` e
  `sum` liam o **primeiro** PD do diretorio, que pela ordem de nome e o mais
  antigo. Revisar o plano desligava a cobranca de Chekhov sem avisar. Passa a
  valer o mais recente, e o `validate` diz qual e quando ha mais de um.
- **Capitulo em `bloqueado` sumia do manuscrito sem uma linha.** O `build` so
  olha a escada `backlog -> pronto`; capitulo com prosa fora dela desaparecia
  calado. Agora e nomeado na saida, e o resumo diz quantos de quantos entraram.

## 0.1.2 — 2026-08-30

### Corrigido

- **`cap move` reabria capitulo em `pronto` sem perguntar.** Apontar o fluxo de
  escrita para um capitulo fechado o devolvia para a bancada em silencio, e
  texto acabado voltava a ser rascunho sem ninguem ter decidido. Sair de
  `pronto` agora exige `--forcar`; todo o resto do kanban continua livre,
  inclusive o `revisao -> escrita` que e o "volta" de rotina da revisao.
- **`brief` avisa** quando o capitulo pedido esta em `pronto`. E leitura, entao
  nao recusa — mas o aviso sai antes de alguem escrever por cima.
- **A versao estava duplicada.** O CLI dizia 0.1.0 com o pacote em 0.1.1.
  Agora `bookfw version` le do `package.json`.

### Nota de teste

O helper do smoke capturava so o stdout, entao aviso em stderr passava
despercebido. Passou a juntar os dois.

## 0.1.1 — 2026-08-30

### Corrigido

- **`build` escrevia sempre no mesmo arquivo.** Conferir a versao fechada com
  `--desde pronto` sobrescrevia em silencio o manuscrito de trabalho por uma
  versao parcial, com o mesmo nome e a mesma cara. Agora e um arquivo por
  corte: o padrao mantem o nome limpo, os outros ganham sufixo (`-esboco`,
  `-pronto`).
- **Corte padrao do `build` passou de `esboco` para `revisao`.** `esboco` inclui
  capitulo sem prosa, o que so serve para conferencia interna — nao para o
  arquivo que as ferramentas de exportacao leem.

### Nota

O repositorio mudou de `trackfw_book` para `bookfw`, alinhando com o nome que o
CLI, o pacote e o plugin ja usavam.

## 0.1.0 — 2026-08-30

Primeira versão. Governança de obra longa: `DEC → PD → SUM → kanban de capítulos → manuscrito`.

### CLI `bookfw`

- `init` — cria o projeto do livro com `livro.yaml`, kanban, canon e `samples/`
- `dec`, `pd`, `sum` — cadeia de artefatos, com templates preenchíveis
- `cap new` / `cap move` — kanban de capítulos (`backlog`, `esboco`, `escrita`, `revisao`, `pronto`, `bloqueado`, `abandonado`)
- `brief` — o pacote do escritor: contrato da obra, style card, contrato da cena, fichas do canon em cena e a cauda do que já foi escrito
- `style` — métrica objetiva da voz do autor sobre `samples/`
- `validate` — gate de governança, com `--json`
- `status` e `context` — estado do kanban e dump para LLM
- `build` — costura o manuscrito a partir do kanban

### Decisões

- **Node zero-dep** em vez de Go: mesma linguagem das ferramentas do `plugin-skill`, sem cadeia de build.
- **Contrato de cena com os campos de roteiro** (`local`, `tempo`, `foco`, `personagens`, `objetivo`, `conflito`, `virada`, `saida`): adaptação para roteiro lê do contrato, não da prosa.
- **`pessoa_narrativa` na obra e `foco` na cena** são coisas diferentes: a primeira é gramatical e vale para o livro inteiro; a segunda é o personagem cuja cabeça o leitor ocupa.
