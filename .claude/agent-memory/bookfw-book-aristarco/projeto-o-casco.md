---
name: projeto-o-casco
description: romance O Casco (pessoal/book/o-casco, v2 em 3 volumes); regras do card que decidem vereditos, o que foi julgado no vol. 3 (2026-12-03) e no vol. 1 (2026-12-05), e a armadilha da paridade 18 vs 20
metadata:
  type: project
---

O Casco: livro por volume em `volumes/<n>` (cada um com livro.yaml, wip_limit 1 — capitulo que volta vai para escrita um por vez). Canon duplicado em `docs/canon` e `volumes/3/docs/canon` (identicos em 2026-12-03): correcao vai nas duas copias.

Regras do style card que decidem achados (conferir no card antes de aceitar leitura paralela):
- refrao ("eu vi, ou eu medi?", "verde nao e prova", "medido contra o que?") no maximo um por capitulo — por isso recusei o caderno com "Medido contra o que?" em O que nao foi verificado.
- "ester" minuscula so de 2005 em diante; sistema/empresa de antes (LOTES.CH, 1995) e "Ester".
- Junior de 2027 responde com pergunta; "por que?"/"e se?" sao da Lia; Marcio fala em datas e numeros.
- demora ao ouvir "Heitor": a narracao registra, nao explica. Comparativo ("demoro menos", "sem demorar") e placar, e o placar ficou so em Matriz (vol. 2). Propus gradacao: Eu demoro. Ele espera (05, 07) / Eu demoro (08) / Um segundo (11) / nada (13).
- sem veredito da narracao sobre o Darci; intencao nunca atribuida a agente.

Planta da sede (canon ester-estofados): sala 2 = sala de guerra no 2o andar; CPD no 1o. Junior nao tem acesso a producao (Inerte); propus "o log que o Augusto me espelha, so leitura".

Custo do Marcio (aliado sem poder): julguei que basta "Vai no relatorio com o meu nome" em Quatro horas + a objecao da diretoria que ele ja faz em 13; recusei convocacao a diretoria (promessa orfa) e "a diretoria nao deu o aditivo" (fato novo contra o Darci).

Revisao de 2026-12-05 (vol. 2, caps. 01 e 06, as duas edicoes do dia): **volta nos dois**, por reparos de uma clausula cada.
- Criterio que aceitei para cortar paragrafo de explicacao tecnica: o corte passa quando o "para que" ja esta numa frase ANTES do bloco e os identificadores estao em portugues (`data_de_credito`, `proximo_dia_util` leem como palavra). Foi o caso do cap. 01.
- O que o corte do cap. 01 deixou descoberto: `LOCAL = ZoneInfo("America/Sao_Paulo")` sem ninguem dizer que e o fuso de Arapongas — pista falsa num capitulo cuja virada e justo fuso, e o alias so ganha nome em Fixture (vol. 3), `ARAPONGAS = ZoneInfo(...)`.
- **Aritmetica da pilha (vale para toda a colecao):** "uma folha por dia" x 18 anos ≈ 4.500 folhas ≈ 45 cm, e A caixa (vol. 3, cap. 17) fixa "a altura de um palmo" (≈ 2.000 folhas) com a pilha entrando inteira na caixa sob dois livros. Taxa declarada em narracao colide com o palmo; as CENAS (vol. 3, caps. 02, 06, 17) sustentam uma folha por dia util.
- Fronteira que datacao de pilha tem de respeitar: "consertar por fora o que nao se pode abrir" vale de 02/01/2008 (sistema da Miragem no ar) a 2024; de 2005 a dez/2007 o que rodava era o Delphi dele.

**Why:** a revisao 2026-12-03 deu volta nos 8 capitulos reescritos; a de 2026-12-05 pegou as duas edicoes do leitor no vol. 2. A proxima rodada vai conferir se essas redacoes entraram.
**How to apply:** ao revisar o vol. 3 de novo, confira primeiro essas regras e as quatro perguntas abertas ao autor (porta trancada do cap. 01, espelho do log, alvo de Fixture 3.800, servidor do Delphi na parede do CPD). Ao revisar o vol. 2, confira os reparos acima antes de qualquer leitura nova.

## Vol. 1 — revisao de 2026-12-05 (caps. 03 e 06)

DEC-2026-12-05 (o fio do presente do vol. 1): os quatro capitulos de presente com achado tem
de ter quatro formas distintas. O 03 virou "a conta fecha com a tela, e fechar nao e prova".
A DEC fica em DUAS copias (`docs/dec/` da raiz e `volumes/1/docs/dec/`) — em 2026-12-05 a da
raiz estava `aceita` e a do volume ainda `proposta`. Conferir as duas.

Armadilha de continuidade do vol. 1: na noite de 26/01/2027 (cena 3.2) o relatorio de paridade
AINDA diz 18 rodadas — o Augusto so ajusta na execucao de sexta 29/01, e o e-mail chega em
02/02 (cap. 12). Logo, cena 3.2 nao pode conferir a paridade e "nao achar nada". E a frase
"o numero que disseram de cor na sala 2 / bate" sobre os 6.014 de dez/2026 e do cap. 12: nao
repetir no 03.

Veredito: cap. 06 fecha (os dois cortes de reexplicacao nao deixaram antecedente solto; o `Z`
deixou de ser nomeado em toda a obra — unica frase que eu devolveria). Cap. 03 volta: paridade
na lista do que bate + dois refroes no capitulo ("medido contra o que?" em 3.1 e "Nao e prova."
no caderno de 3.2, que ainda e refrao do vol. 3).

**Why:** a proxima rodada do vol. 1 confere se esses dois reparos entraram.
**How to apply:** ao revisar o vol. 1, cheque primeiro a paridade 18 vs 20 e a contagem de
refrao por capitulo antes de qualquer leitura de voz.
