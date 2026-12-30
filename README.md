# bookfw

Governança para escrever livros. Mesmo princípio do [trackfw](https://github.com/lourivalgarciajunior/trackfw-main) aplicado à obra longa: nada de prosa sem plano, nada de capítulo sem contrato, nada de promessa sem pagamento.

```
DEC  →  PD  →  SUM  →  backlog → esboco → escrita → revisao → pronto  →  manuscrito
```

## O problema que ele resolve

Escrever texto longo trava por três motivos, sempre os mesmos:

1. **Não se sabe para onde o texto vai** — o desfecho não foi escrito antes do capítulo 1.
2. **Cada sessão começa do zero** — releitura do que já existe consome a energia que era da escrita.
3. **O texto se contradiz** — o capítulo 20 esquece o que o capítulo 3 afirmou.

O bookfw ataca os três com artefatos, não com força de vontade: **plano diretor** com desfecho e promessas numeradas, **briefing de cena** que entrega o contexto mínimo e suficiente, e **canon** que registra todo fato afirmado.

Ninguém escreve um livro. Escreve-se uma cena por vez, com contrato declarado e contexto fechado.

## Instalação

Requer Node 22 ou superior. Sem dependências.

```bash
npm install -g bookfw
```

Ou, do repositório:

```bash
npm link
```

## Uso

```bash
bookfw init "Titulo da obra" --genero suspense --autor "Seu Nome"
bookfw style                       # mede sua voz sobre samples/
bookfw dec "Narracao em primeira pessoa no passado"
bookfw pd                          # plano diretor
bookfw sum                         # sumario derivado do plano diretor
bookfw sum --materializar          # a tabela do sumario vira kanban
bookfw canon new personagem "Marta" --apelidos "Dona Marta"
bookfw cena add 1 --local Cozinha --objetivo "atender antes que desliguem"
bookfw cap move 1 esboco
bookfw cap move 2..5 escrita        # lista e faixa tambem valem
bookfw cap renumber 5 9             # arquivo e frontmatter juntos
bookfw cap retitle 9 "O nome novo"   # arquivo, frontmatter e o # do corpo
bookfw brief 1 --cena 1.1          # o pacote que o escritor recebe
bookfw validate
bookfw cap move 1 revisao
bookfw cap move 1 pronto
bookfw build
bookfw docx                        # a versao que vai para a mao do leitor
bookfw revisao "o que mudou"       # numera a leitura: rosto, rodape e nome do DOCX
bookfw pdf                         # o PDF de cada DOCX de revisao (LibreOffice ou Word)
bookfw capa brief                  # o briefing que vai para o gerador de imagem
bookfw capa --formato ebook,impressao
```

Consulta: `bookfw status`, `bookfw context` (dump da governança formatado para LLM).

## Anatomia de um projeto

```
livro.yaml                      contrato invariante da obra
docs/dec/                       decisoes de obra (pessoa narrativa, tempo verbal, final)
docs/plano-diretor/             premissa, promessas numeradas, arco, desfecho
docs/sumario/                   capitulos com funcao no arco
docs/canon/personagens/         fichas
docs/canon/lugares/             fichas
docs/canon/cronologia.md        linha do tempo canonica
docs/canon/regras.md            o que e verdade nesta obra
docs/fragmentos/                documentos sem narrador, entre capitulos
docs/style-card.md              a voz do autor, medida e julgada
samples/                        textos ja escritos pelo autor
capitulos/<estado>/             o kanban
capa/                           briefing, arte do autor e a capa composta
manuscrito/                     saida do build e do docx
```

## Contrato de cena

Cada capítulo carrega blocos de contrato, e a prosa vai logo abaixo de cada um:

````markdown
```cena
id: 6.1
local: UTI do hospital de referencia
tempo: 26 de fevereiro de 2023, comeco da manha
foco: Lourival
personagens: [Lourival]
objetivo: descobrir, sozinho, se esta melhorando
conflito: so tem os numeros do monitor e ninguem para traduzir
virada: percebe que passou a noite sem nenhum ajuste de emergencia
saida: entende que estabilidade nao e vitoria, e ausencia de piora
promessas: [P2]
paga: []
palavras_alvo: 1100
```
````

`objetivo`, `conflito` e `virada` são obrigatórios — cena sem os três é resumo, e o gate reprova.

São os mesmos campos que um roteiro pede depois. Adaptar a obra para cinema lê daqui, sem reler o livro.

**Onde a prosa de uma cena começa e termina:** do fim do contrato dela até o
contrato seguinte. Cabeçalho não interrompe prosa — ele é estrutura de trabalho
e não entra no manuscrito. Nota, dúvida e pendência vão em comentário HTML
(`<!-- ... -->`), que sai da contagem e do manuscrito.

## A guarda do pronto

Capitulo em `pronto` nao sai de la sem `--forcar`:

```bash
bookfw cap move 3 escrita             # recusa, e diz o porque
bookfw cap move 3 escrita --forcar    # reabre
```

Existe por um motivo pratico: apontar o fluxo de escrita para um capitulo
fechado o devolvia para a bancada em silencio. Todo o resto do kanban continua
livre — inclusive o `revisao -> escrita`, que e o "volta" de rotina da revisao.

## O gate

`bookfw validate` cobra:

- plano diretor e sumário existentes
- cena com objetivo, conflito e virada
- personagem de cena com ficha no canon
- foco declarado que existe no canon
- estado do arquivo coerente com o frontmatter
- limite de capítulos em escrita ao mesmo tempo
- numeração sem duplicata
- capítulo em revisão ou pronto com prosa de verdade, dentro da faixa de palavras
- **toda promessa do plano diretor plantada e paga**
- fragmento com `id` único e `depois_do_capitulo` apontando para capítulo que existe

Com mais de um plano diretor em `docs/plano-diretor/`, **vale o mais recente** —
e o gate diz qual, para a escolha não ser silenciosa.

O gate também **lê a tabela do sumário e compara com o kanban**, nos dois
sentidos: capítulo escrito que não está no outline, capítulo planejado que nunca
foi materializado, título que divergiu. São avisos — escrever é iterativo, e
quem decide qual lado corrigir é o autor.

Não há checagem de buraco na numeração, de propósito: buraco só significa algo
contra o plano, e essa comparação já é feita. Numeração com vão declarado no
sumário passa limpa.

Quando reprova, o gate **dá o comando que resolve**: personagem sem ficha vira
`bookfw canon new personagem "X"`, capítulo sem contrato vira `bookfw cena add 3`.
Regra da casa: o gate não cobra artefato que o CLI não saiba criar.

## Do sumário para o kanban

`bookfw sum --materializar` lê a tabela do sumário e cria os capítulos em
`backlog/`. É idempotente — capítulo que já existe é pulado —, então acrescentar
linha ao sumário e rodar de novo cria só o que falta. `--simular` mostra antes.

A tabela é lida **por nome de coluna**, não por posição: obras diferentes trocam
a coluna final. Linha que não vira capítulo — um vão como `| 04–06 | a escrever |`
— é reportada como ignorada, com o motivo. Nada some calado.

## O manuscrito

`bookfw build` costura a partir de `revisao` (ou do que `--desde` mandar) e diz
quantos capítulos de quantos entraram. Capítulo com prosa que ficou de fora da
escada — em `bloqueado` — é **nomeado na saída**: buraco no manuscrito não sai
calado.

## Fragmentos

Documento sem narrador que entra **entre** capítulos — relatório, log,
memorando, transcrição, boletim. É o recurso de lore que o leitor monta
sozinho: o passado chega em pedaços, meio passo à frente do que os personagens
sabem, e ninguém no livro comenta.

Um arquivo por fragmento, em `docs/fragmentos/`:

```markdown
---
id: F01
depois_do_capitulo: 4
tipo: boletim trimestral
promessas: [P1]
---

# F01 — Boletim ao cotista

Taxa de acerto impressa no rodapé, sem ninguém comentando.
```

`id` é obrigatório e único — é ele que ordena dois fragmentos que seguem o
mesmo capítulo. `depois_do_capitulo` é a posição, **como número**: o texto
livre vai no `tipo`. O título sai do que vem depois do travessão no `# ...`;
sem cabeçalho, cai para o `tipo` e depois para o `id`. Régua horizontal na
borda do corpo é decoração do arquivo e não sai duplicada — o separador quem
põe é o `build`.

`bookfw build` e `bookfw docx` intercalam o fragmento depois do capítulo
declarado e dizem quantos emitiram. No DOCX ele sai em página própria, com o
título em itálico e o corpo um ponto menor, recuado dos dois lados: o leitor
vê de longe que aquilo não é capítulo. Fragmento apontando para capítulo
**abaixo do corte** não sai — anexo sem o texto a que se refere não é leitura.

O gate cobra `id` presente e único, posição numérica apontando para capítulo
que existe, e promessa que esteja no plano diretor. Promessa declarada em
fragmento conta como **plantada**: um fio pode ser aberto num documento e pago
numa cena. Fragmento **não paga** promessa — pagamento é desfecho, e desfecho
acontece com alguém em cena.

Obra sem `docs/fragmentos/` sai exatamente como sempre saiu. O diretório
ausente não é erro e não gera aviso.

## A versão de leitura

`bookfw docx` produz o arquivo que vai para a mão de quem lê: miolo A5,
serifado, rosto, rodapé numerado, sem nenhuma marcação de trabalho. Lê o mesmo
corte que o `build` — `--desde` vale igual, e o padrão é o mesmo — direto do
kanban, então não depende de o `build` ter rodado antes.

Duas páginas editoriais entram se existirem, uma página por seção `## `:
`docs/front-matter.md` antes do primeiro capítulo, `docs/apendice.md` depois do
último. O texto é da obra — aviso de conteúdo, nota de versão, glossário,
fontes.

**A marcação vira formatação, e não texto.** O `docx` interpreta o markdown que
a prosa usa: `**negrito**`, `*itálico*`, `` `código` `` em fonte monoespaçada,
`> citação` com recuo e corpo menor, lista com marca, lista numerada, tabela em
tubos como tabela de verdade, bloco cercado por ``` ``` `` com as quebras e os
espaços onde estão, e `* * *` como ornamento de cena. Marcador de citação sai de
**todas** as linhas do bloco, não só da primeira.

Fora dessa lista — link, imagem, riscado, nota de rodapé, HTML, lista aninhada —
o texto sai como está escrito. O escopo é o markdown que as obras usam, não o
que a especificação permite.

**Capítulo não confirmado sai carimbado.** Se o frontmatter tem `verificar:`
preenchido — na mesma linha ou em lista abaixo —, o capítulo abre com uma
ressalva em itálico, para que suposição não passe por apuração. O texto do
carimbo sai de `ressalva_verificar` no `livro.yaml`; sem ele, o padrão é
*Fatos ainda nao verificados pelo autor*. Memória e livro técnico não ressalvam
com as mesmas palavras:

```yaml
ressalva_verificar: Afirmacoes a conferir em fonte primaria antes de publicar
```

`origem:` contendo `ESPECIME` carimba mais forte, e tem precedência. A saída
diz **quantos capítulos foram carimbados** — carimbo que some vira número, não
descoberta na leitura do arquivo pronto.

O pacote `docx` é dependência **opcional**: o resto do bookfw não tem
dependência nenhuma, e quem só governa texto não precisa carregar um gerador de
OOXML para rodar `status` ou `validate`. Sem ele, só este comando falha, e a
mensagem diz o que instalar.

**Página nova sem página em branco.** A partir da 0.9.0, cada página nova é
propriedade do primeiro parágrafo dela (`pageBreakBefore`), e não um parágrafo
só de quebra. O parágrafo de quebra deixava página vazia antes de cada divisor
de Parte e depois do capítulo que terminava rente ao pé.

### Referência bíblica, sumário, índice e página final

Cinco chaves do `livro.yaml` ligam o que a versão de leitura de uma obra
religiosa ou de não-ficção costuma pedir. Obra sem nenhuma delas sai como antes.

```yaml
referencia_biblica: romano        # ou arabico; liga o estilo e o gate
referencia_biblica_corpo: 9       # em pontos; o texto corre em 10,5
sumario: sim
indice: personagens
indice_excluir: [O leitor, Jesus]
```

- **`referencia_biblica`.** A referência entre parênteses — `(Mateus 20,3-4)`,
  `(II Coríntios 4,7)`, `(Salmo 139(138),13)` — sai em itálico e com corpo
  menor. Ela é reconhecida pela lista de livros da Bíblia, e não por "número,
  vírgula, número". Por isso o `validate` passa a reprovar a referência **sem
  livro**, como "(20,3-4)": o leitor não tem como adivinhar o livro, e a
  referência incompleta sairia sem estilo sem ninguém ver. No modo `romano`, o
  gate também reprova o livro numerado em algarismo ("1 Coríntios"). Um valor
  desconhecido desliga a regra, com aviso.
- **`sumario: sim`.** Uma página "Sumário" depois do front matter, com as
  Partes e os capítulos.
- **`indice: personagens`.** Uma página "Índice" no fim, com os nomes das fichas
  de personagem do canon e as páginas onde eles aparecem. O apelido só vale na
  cena que declara a ficha em `personagens:`: "José" é José de Nazaré no
  capítulo que o declara e José do Egito no outro. Só entra termo que começa
  com maiúscula, o mais longo primeiro. `indice_excluir` tira fichas do índice.
- **`docs/pagina-final.md`.** Se existe, vira uma página depois do último
  capítulo, com o título da seção `## ` e cada linha alinhada à direita, no pé
  da página. O título entra no sumário.

**Sumário e índice são campos do Word:** o número de página só existe depois que
alguém pagina o texto. O DOCX sai marcado para o Word atualizar os campos ao
abrir, e o `bookfw pdf` com Word atualiza os campos antes de exportar. Por outro
conversor, os campos podem sair sem número, e o comando avisa.

## As Partes

O `ato:` do frontmatter diz a que Parte um capítulo pertence. O plano diretor,
numa tabela cuja **primeira coluna se chama `Parte`**, diz o nome dela:

```markdown
| Parte | Capitulos | Funcao |
|---|---|---|
| I — A natureza do problema | 01–04 | mostrar que a travessia é o problema |
| II — A linha do tempo | 05–09 | o que muda no sistema em cada virada |
```

`build` e `docx` casam as duas coisas e emitem o divisor quando o ato muda: uma
linha `## Parte I — A natureza do problema` no manuscrito, uma **página própria**
no DOCX. A saída diz quantas Partes emitiu.

O casamento é pelo algarismo romano no início da célula; sem romano em nenhuma
linha, vale a ordem das linhas. Ato que não tem linha na tabela **não inventa
título** — fica sem divisor, e o `build` avisa, porque ato errado no frontmatter
é o tipo de coisa que só aparece quando alguém procura.

Nada disso é obrigatório: obra sem tabela de Partes, ou sem `ato`, sai como
sempre saiu.

> A tabela é achada pelo **cabeçalho da coluna**, não pela seção. O template de
> plano diretor já traz um `## Estrutura` com coluna `Ato` — a estrutura de três
> atos da ficção, cujas células são `1`, `2a`, `2b`. Procurar por seção fazia o
> leitor emitir "Parte II — 2a".

## A revisão

Um livro vai a leitores externos várias vezes antes de fechar, e o arquivo saía
sempre com o mesmo nome. Quem recebia não sabia qual estava lendo; quem mandava
não tinha como dizer "a versão que você leu" sem descrever o conteúdo. O commit
não serve de unidade de leitura — houve dezesseis entre duas leituras do mesmo
livro —, e o `livro.yaml` é invariante por decisão de obra, então não pode
carregar um contador.

`bookfw revisao "o que mudou"` registra uma revisão da obra em
`docs/revisoes.md`: número sequencial, data, capítulos por estado, palavras,
capítulos com ressalva, o commit curto quando a obra está num repositório git, e
a nota. **A nota é obrigatória** — revisão sem motivo escrito é revisão que
ninguém distingue da anterior.

O registro é **append-only**. Uma revisão nunca se edita; registra-se a próxima.
O número é sempre o maior existente mais um, então uma linha apagada à mão não
faz duas revisões colidirem.

Quem lê o registro carimba a revisão no que sai:

- `status` mostra a revisão corrente, ou avisa que não há nenhuma;
- `build` escreve `_Revisao N — data_` sob o título do manuscrito;
- `docx` põe a revisão e a nota na página de rosto, o número no rodapé, e o
  arquivo passa a chamar-se `<titulo> — revisao N.docx`. Sem revisão registrada
  o arquivo sai com o nome antigo e a saída **avisa** — não bloqueia, porque
  rascunho para uso próprio não deveria exigir cerimônia;
- `context` inclui o registro, para um agente saber em que revisão a obra foi
  lida por alguém de fora.

O que a revisão **não** é: não é versão semântica (prosa não tem API), não é tag
de git (o bookfw não escreve no git de ninguém — só lê o commit corrente), e não
mora no manifesto. É a história de leitura da obra, e só isso.

## O PDF das revisões

`bookfw pdf` converte **cada DOCX de revisão** de `manuscrito/` — todo arquivo
`<titulo> — revisao N.docx` — num PDF de mesmo nome, ao lado dele.

```bash
bookfw pdf                         # todas as revisoes que ainda nao tem PDF atualizado
bookfw pdf --revisao 2             # so uma
bookfw pdf --forcar                # reconverte mesmo o que ja esta atualizado
bookfw pdf --conversor word        # soffice, word, ou um executavel proprio
```

**O PDF sai do DOCX, e não do manuscrito.** O DOCX é a versão de leitura já
aprovada, com rosto, carimbo, Partes e ressalvas; e a revisão antiga só existe
como DOCX. Gerar da prosa atual daria a revisão nova com o nome da velha.

**A conversão é de um processador de texto do sistema**, porque nenhum motor
dentro do Node lê DOCX com fidelidade. O comando procura, nesta ordem:
`--conversor` ou `BOOKFW_PDF_CONVERSOR`; o LibreOffice (`soffice`); e o Microsoft
Word por automação COM, no Windows. Um conversor próprio é qualquer executável
que receba `<entrada.docx> <saida.pdf>` — script `.mjs` roda com o Node do CLI.

- A trava do Word (`~$...docx`) e o DOCX sem número de revisão ficam fora.
- PDF mais novo que o DOCX é pulado; a saída diz quantos converteu, quantos
  pulou e com qual conversor.
- Só conta como gerado o arquivo que nasceu ou mudou nesta execução e começa com
  `%PDF`. Conversor que falha, ou escreve outra coisa, faz o comando falhar
  dizendo qual DOCX.
- Nenhum caminho passa por shell. O Word abre o documento **somente leitura** —
  pode estar aberto na sua tela — e fecha no fim, com ou sem erro.
- Revisão registrada sem DOCX não ganha PDF, e a saída lista quais.

Decisão em `ADR-2026-09-13-pdf-da-obra-sai-da-conversao-do-docx-de-cada-revisao-por-conversor-externo-detectado`.

## Publicar

`bookfw publicar` gera os arquivos que vão para a loja, em
`manuscrito/publicacao/`. Ele **não envia nada**: quem publica é você.

```bash
bookfw publicar                          # os três arquivos
bookfw publicar --formato ebook          # só um: ebook, impresso ou capa
bookfw publicar --formato impresso --miolo a5
bookfw publicar --formato capa --paginas 110
bookfw publicar --formato capa-dura      # so quando pedida
```

| Arquivo | O que é |
|---|---|
| `<titulo> — ebook.docx` | sumário com um link por entrada, sem número de página, rodapé nem índice |
| `<titulo> — impresso.pdf` | o miolo, em 6×9 polegadas; o DOCX que o gerou fica ao lado |
| `<titulo> — capa do impresso.pdf` | verso, lombada e frente a 300 dpi, com sangria |
| `<titulo> — capa da capa dura.pdf` | o mesmo, na medida da capa dura 6×9 do KDP, de 75 a 550 páginas, só tipográfica |

- **Sem marca de revisão.** Nada de número, nota ou "versão de leitura", no texto
  ou nos metadados. A saída do comando diz de qual revisão o texto saiu.
- **Capítulo com ressalva recusa.** `verificar:` preenchido ou `origem: ESPECIME`
  param o comando, que diz quais capítulos são. O corte padrão é `pronto`, e
  capítulo com prosa que ficou de fora é nomeado.
- **O miolo é 6×9 por padrão.** `miolo: a5` no `livro.yaml`, ou `--miolo a5`,
  escolhe o outro. A mancha de texto é a mesma nos dois, então a paginação também
  é. A capa do impresso só existe em 6×9.
- **A lombada usa as páginas contadas no PDF do miolo**, e não a estimativa. Mudou
  o texto, rode de novo: a lombada muda junto.
- **Edição em outro idioma:** `idioma: en`, `es`, `fr` ou `it` no `livro.yaml` troca os
  rótulos que o gerador imprime (sumário, índice, capítulo, parte) e a língua do
  documento. Sem a chave, português. Idioma sem tabela é erro.
- O PDF do miolo sai do mesmo conversor do `bookfw pdf` (`--conversor`). Com
  outro que não o Word, confira os números do sumário e do índice.

A lombada vale para **papel branco**. Confira a capa no visualizador da loja antes
de aprovar: as folgas e a área do código de barras usadas aqui vieram de fonte
secundária. Decisão em
`ADR-2026-12-30-publicacao-e-um-comando-proprio-que-gera-ebook-miolo-e-capa-sem-marca-de-revisao`.

## A capa

O fluxo termina no livro publicado, e a capa é o único artefato que precisa de
uma coisa que o CLI não tem: arte rasterizada. A resposta é a mesma que o `brief`
deu para a escrita — **capa é um problema de briefing antes de ser um problema
de desenho**.

```bash
bookfw capa brief     # capa/briefing.md, derivado da obra
# gere a arte, salve como capa/arte.png
bookfw capa --formato ebook,impressao,miniatura
```

`capa brief` monta o pacote a partir do que já está governado: premissa, tema,
promessa ao leitor, promessas numeradas, lugares do canon, léxico medido pelo
`style` e a seção "Não vai ter" do plano diretor. **Cada bloco aponta a origem**
— linha errada se corrige na fonte, não no briefing, senão a próxima geração
reescreve o conserto. Sai com prompt pronto para colar e com o que **não** deve
aparecer na arte.

`capa` compõe. Com `capa/arte.png` no lugar, a arte entra **em data URI** —
nunca por caminho relativo, que abriria na sua máquina e quebraria na da
gráfica. Sem arte, a capa sai **tipográfica**, com paleta derivada do gênero:
capa legítima, e o que desbloqueia o livro pronto sem ilustração.
`--tipografica` força essa forma mesmo havendo arte.

| Formato | O que é |
|---|---|
| `ebook` | 1600×2560, o padrão de Kindle, Kobo e Google Play |
| `impressao` | capa espalhada 6×9 com verso, lombada e sangria |
| `miniatura` | para mandar junto com o DOCX a quem vai ler e opinar |
| `svg` | só o vetor, sem rasterizar |

### A quarta capa

O verso da capa de impressão sai de **`docs/quarta-capa.md`** quando esse arquivo
existe, e da seção **Promessa ao leitor** do plano diretor quando não. A saída do
comando diz qual das duas usou.

O arquivo **inteiro** é o texto: sem título, sem frontmatter, sem comentário — o
que estiver nele vai para a contracapa. Arquivo vazio ou só com espaço conta como
ausente e cai na Promessa. Parágrafos separados por linha em branco saem
separados na capa, e a marcação markdown é removida.

Escreva um quando a contracapa importar. A Promessa é o **contrato** da obra, que
o gate cobra; a contracapa é onde o leitor decide comprar. Em *O Casco* a
automática compunha certo e dizia a coisa errada — começava com *"Este livro
promete um suspense em que…"*.

**Quanto cabe é conta, não palpite:** o comando quebra o texto e conta quantas
linhas ficam acima da área do código de barras. O que passa disso é **avisado com
número**, e não cortado calado.

**O SVG sai em todo formato**, não só no ebook: é a fonte da verdade, versiona
em texto no git, e a capa de impressão é justamente a que mais precisa de ajuste
fino. A lombada é calculada da contagem de palavras, e o comando declara quantas
páginas assumiu. A quarta capa recebe a promessa ao leitor do plano diretor —
capa espalhada com verso em branco não é entregável.

Com o livro fechado, `bookfw capa --formato impressao --paginas N` troca a
estimativa pelo número real: a lombada sai certa, o título fica centralizado nela
com 0,0625 polegada livre de cada lado, e a capa sai também em PDF. O
`bookfw publicar` faz isso sozinho.

Sobre a arte entra um véu escuro, para o título ler. Ele é calibrado para foto
clara e **apaga arte que já nasce escura** — `--escurecer 0.05` quase não
escurece, `--escurecer 0` não põe véu nenhum. A saída diz quanto aplicou e de onde.

Grave a calibragem em `capa_escurecer`, no `livro.yaml`: ela é **da obra**, não do
comando. É o que torna as capas compostas descartáveis — com a chave no lugar,
`bookfw capa` sem flag nenhum regenera a mesma capa, e os arquivos gerados podem
ficar no `.gitignore` ao lado do DOCX.

O PNG precisa de `@resvg/resvg-js`, dependência **opcional**. Sem ele o comando
entrega o SVG, avisa e diz o que instalar.

> A largura do título é estimada por média de glifo, não medida na fonte real.
> Título no limite pode precisar de ajuste manual — o comando avisa quando
> quebrou em mais de uma linha, em vez de esconder a estimativa.

## Style card

`bookfw style` mede sobre `samples/`: frase mediana, desvio, proporção de frase
curta e longa, parágrafo mediano, proporção de diálogo, perguntas e primeira
pessoa por mil palavras.

O léxico sai em **duas listas**, porque são coisas diferentes. *Léxico da obra* —
substantivo, adjetivo e verbo recorrentes, descontadas as palavras funcionais —
é do que o livro é feito, e é o que o briefing de capa consome. *Tiques de voz* —
hedge, intensificador e advérbio em `-mente` — vêm **com taxa por mil palavras**,
porque `apenas` e `talvez` não são ruído: são a hesitação característica do autor.

> Frequência bruta em português devolve palavra funcional por construção. A lista
> antiga entregava dez funcionais em doze. Ampliar a lista de exclusão atacaria o
> sintoma; a medida é que estava errada.

Amostra abaixo de 1000 palavras sai com ressalva no próprio bloco. Métrica sobre
amostra insuficiente é pior que métrica ausente, porque parece medida. O bloco gerado não se edita à mão.

O julgamento — o que o autor faz de propósito, o que ele nunca faz — é escrito por cima, e o card inteiro entra em todo briefing de cena. É o que faz a primeira versão sair na voz do autor.

## Plugin do Claude Code

As skills, os subagents e os comandos vivem em [`plugin-skill`](https://github.com/lourivalgarciajunior/plugin-skill), no plugin `bookfw`:

```bash
claude plugin marketplace update indieexpert
claude plugin install bookfw@indieexpert
```

Os subagents são as Musas: Calíope (plano diretor), Melpômene (enredo e tensão), Erato (personagens), Tália (diálogo), Euterpe (voz), Clio (canon e continuidade), Urânia (pesquisa), Aristarco (revisão editorial) e Hermes (manuscrito e publicação).

Comandos: `/bookfw:init`, `:style`, `:dec`, `:pd`, `:sum`, `:draft`, `:canon`, `:review`, `:move`, `:status`, `:validate`, `:build`.

## Testes e lint

```bash
npm run check
```

`npm test` é o smoke: cria projetos descartáveis, percorre o fluxo inteiro e
confere que o gate reprova o que tem de reprovar. `npm run lint` é o gate do
próprio repositório — template que nenhum comando lê, placeholder que nada
preenche, comando fora da ajuda ou do README, versão sem entrada no changelog,
arquivo que o npm não empacota, módulo órfão em `src/`. Cada regra nasceu de
alguma coisa que já quebrou.

O CI roda os dois em Linux e Windows. O autor escreve no Windows, e é lá que
aparecem os bugs de CRLF e de nome de arquivo.

## Publicação

Versão nova sai de uma release do GitHub, e o `.github/workflows/publish.yml`
publica sozinho — sem token guardado em lugar nenhum. O GitHub emite um token
OIDC de vida curta para aquela execução, e a npm o aceita porque a página do
pacote declara este repositório e este arquivo de workflow como publicador
confiável.

```bash
# 1. version no package.json e seção no CHANGELOG, no mesmo commit
# 2. tag e release
git tag v0.8.0 && git push origin v0.8.0
gh release create v0.8.0 --generate-notes
```

O workflow reprova alto quando a tag não casa com a `version` do `package.json`,
quando a versão já existe no registry, ou quando `npm run lint` ou `npm test`
falham. Versão publicada no npm não volta atrás depois de 72 horas — o gate
existe por isso.

## Licença

MIT — veja [LICENSE](LICENSE). Copyright (c) 2026 Lourival Garcia — IndieExpert.
