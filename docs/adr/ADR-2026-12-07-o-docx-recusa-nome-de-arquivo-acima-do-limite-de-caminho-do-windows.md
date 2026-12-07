---
status: Accepted
date: 2026-12-07
author: "Lourival Garcia"
---

# ADR: o docx recusa nome de arquivo acima do limite de caminho do Windows

> Date: 2026-12-07 | Status: Accepted

## Context

A `REQ-2026-12-07` poe o subtitulo da obra no nome do DOCX, para que dois volumes
de uma colecao na mesma revisao nao saiam com o mesmo nome — o eixo que a
`ADR-2026-09-05` nao cobriu. O nome passa de `<titulo> — revisao N.docx` para
`<titulo> — <subtitulo> — revisao N.docx`, e com isso cresce.

A REQ declarou que isso precisava ser **medido** antes de o formato ser fixado, e
que, se a medicao obrigasse a truncar, seria decisao nova e pediria ADR. Mediu-se
em 2026-12-07, nesta maquina (Windows 11, `LongPathsEnabled = 0`), e o resultado
nao foi o esperado em **nenhuma** das duas direcoes.

### O que foi medido

**1. O caso realista nao chega perto do limite.**

| | caracteres |
|---|---|
| subtitulo de referencia (`ninguem-nasce-santo`) | 70 |
| `...\o-casco\volumes\3\manuscrito\O Casco - revisao 4.docx` (hoje) | 73 |
| o mesmo com o subtitulo de 70 | 146 |
| limite classico do Windows | 260 |

Sobram 114 caracteres de folga. A raiz do projeto poderia ter ate ~162
caracteres antes de o limite ser alcancado.

**2. O limite nao reprova a escrita — e aqui a suposicao estava errada.**

```
$ node -e "... mkdir fundo; writeFileSync(alvo, 'x')"
mkdir ok em 171 chars
alvo: 280 chars (limite classico 260)
writeFileSync OK — tamanho 1
```

**O Node escreveu um arquivo com 280 caracteres de caminho**, com
`LongPathsEnabled = 0`, porque o libuv prefixa `\\?\` nas chamadas de arquivo e
passa por cima do `MAX_PATH`. A REQ supunha que haveria "erro de sistema de
arquivos" a tratar. **Nao ha erro nenhum:** o comando sai 0.

**3. E o arquivo que o Node escreve, o Windows do usuario nao abre.**

```
PowerShell enxergou: 280 chars
Get-Content FALHOU: ItemNotFoundException
  | Nao e possivel localizar o caminho 'C:\Users\louri\AppData\...'
```

O `Get-ChildItem -Recurse` **lista** o arquivo, e o `Get-Content -LiteralPath`
**nao o acha** — e a mensagem diz que o caminho nao existe, o que e mentira: ele
esta ali. Consumidor Win32 classico nao alcanca o caminho.

🔴 **E isso atinge o proprio bookfw.** O `pdf.mjs` usa, por padrao no Windows, a
automacao COM do Microsoft Word (`src/pdf.mjs:79`), que e consumidor Win32. Um
DOCX que o `docx` escreve com sucesso pode ser um DOCX que o `pdf` nao converte
e que o autor nao abre com dois cliques.

### Por que isto e pior do que um erro

O modo de falha medido e: **sucesso aparente, artefato inutilizavel**. O comando
sai 0, o arquivo aparece na pasta, o autor manda ao revisor, e o revisor nao
abre. Nenhuma mensagem em lugar nenhum aponta a causa, e a unica mensagem que
existe — a do Windows — afirma que o caminho nao existe.

## Decision

**O `bookfw docx` recusa gerar quando o caminho completo do arquivo passaria do
limite classico de 260 caracteres, com mensagem que diz o numero medido, o
limite e as duas saidas.** Nao trunca, e nao avisa-e-escreve.

Tres razoes, em ordem de peso:

1. **Truncar quebra o contrato da `ADR-2026-09-05`.** O nome do arquivo existe
   para o leitor externo saber **o que** esta lendo, sem abrir o repositorio.
   Nome truncado identifica mal, e dois nomes truncados podem voltar a colidir —
   que e exatamente o problema que aquela ADR fechou.
2. **Avisar e escrever entrega um arquivo que nao abre.** A `ADR-2026-09-05`
   avisa-e-segue no caso de revisao nao registrada, e ali o arquivo gerado
   **funciona** — e so rascunho sem cerimonia. Aqui o arquivo nao funciona, e
   avisar nao o faz abrir.
3. **E a mesma familia do `:`, e o repositorio ja decidiu recusar.** O
   `checaTitulo` (`src/novo.mjs:5`) e o `cap retitle` (`src/cap.mjs:149`)
   **recusam** titulo com dois-pontos — "o NTFS trunca o arquivo para 0 byte" —
   em vez de avisar. Caminho longo demais e o mesmo tipo de defeito: um nome que
   o sistema de arquivos aceita e as ferramentas do usuario nao honram.

**O limite e 260 e nao se le do registro.** `LongPathsEnabled = 1` faria o Node
e algumas ferramentas modernas funcionarem, mas nao o Word por COM nem o duplo
clique no Explorer. Ler a chave daria permissao com base numa garantia que o
consumidor real nao oferece.

## Consequences

**Positivas.**

- O autor descobre o problema na hora de gerar, com o numero na tela, e nao
  quando o revisor diz que o arquivo nao abre.
- O `pdf` deixa de herdar um DOCX inconversivel.
- O nome continua identificando a obra inteira, sem truncamento.

**Negativas, e sao aceitas.**

- Obra com titulo e subtitulo longos dentro de uma raiz funda **nao gera**, e o
  autor tem de encurtar um dos dois ou mover o projeto. Com a folga medida (114
  caracteres no caso real) isso deve ser raro, e a mensagem diz o que fazer.
- O limite e de Windows e a recusa vale **em todo sistema**, para o artefato ser
  o mesmo em qualquer maquina: obra gerada no Linux que nao abriria no Windows
  nao e um artefato melhor, e um problema adiado.
- O `titulo` do `livro.yaml` continua sem guarda de `:` — anterior a esta
  decisao, declarado como residual no ML-0A do roadmap, e fora deste escopo.

## Alternatives Considered

| Opcao | A favor | Contra | Por que nao |
|---|---|---|---|
| Truncar o subtitulo no nome | sempre gera | quebra o contrato da ADR-2026-09-05: o nome deixa de identificar, e dois truncados podem colidir | o nome e a identidade do artefato |
| Avisar e escrever | nao bloqueia ninguem | entrega arquivo que o Word nao abre; aviso nao faz abrir | o modo de falha medido e sucesso aparente |
| Deixar o erro do sistema aparecer | sem codigo novo | **nao existe erro** — medido: o Node escreve 280 caracteres com sucesso | nao ha o que deixar aparecer |
| Ler `LongPathsEnabled` do registro | respeita a maquina | a chave nao faz o Word por COM nem o Explorer alcancarem o caminho | daria permissao sem garantia |
| Nao por o subtitulo no nome | sem risco nenhum | tres volumes na mesma revisao voltam a ter o mesmo nome | e o problema que a REQ existe para consertar |
