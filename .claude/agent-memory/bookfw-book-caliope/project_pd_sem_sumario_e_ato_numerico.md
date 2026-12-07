---
name: pd-sem-sumario-e-ato-numerico
description: PD entregue sem SUM reprova o validate por construcao; e Parte so ganha divisor quando o ato do capitulo e numero (2a/2b nao casam)
metadata:
  type: project
---

Dois comportamentos do bookfw que pegam quem entrega so o plano diretor
(medido no bookfw 0.10.5, em 2026-11-30, no vol. 1 de O Casco):

1. `bookfw validate` da ERRO "plano diretor sem sumario" assim que existe um PD
   e nenhum SUM. O template do `bookfw pd` ja conta como PD. Entrega de PD
   sozinha nunca fecha com zero erros; o esperado e esse erro + avisos de
   promessa sem cena.
2. O divisor de Parte do `build`/`docx` usa `Number(cap.fm.ato)`. Capitulo com
   `ato: 2a` ou `2b` fica sem divisor, e `ato: 3` casa com a Parte III mesmo que
   o PD pense em "ato 3 = Parte IV". A tabela `Parte` casa por romano 1..n.

**Why:** quem pede "zero erros" ao entregar PD espera algo que o gate nao
permite; e uma obra com atos 1/2a/2b/3 e quatro Partes sai com divisores
errados ou faltando, sem aviso claro.

**How to apply:** no relatorio de PD, diga que o erro de sumario e esperado e
so some com o SUM. Ao propor Partes, escreva no PD que o `ato:` dos capitulos
leva o numero da Parte (1..n), separado da coluna Ato da Estrutura. Ver
[[mapa-promessas-sem-gate]].
