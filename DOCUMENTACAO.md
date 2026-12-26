# Como o Pergunte ao Felipe funciona

O chat responde perguntas de recrutadores sobre a carreira do Felipe usando só o que já está público no [portfólio](https://caetano0062.github.io/). Cada frase da resposta aponta para o trecho que a prova.

- [O que dá para fazer](#o-que-dá-para-fazer)
- [O caminho de uma pergunta](#o-caminho-de-uma-pergunta)
- [Comparar vaga](#comparar-vaga)
- [Decisões do projeto](#decisões-do-projeto)
- [O que o teste com a IA real ensinou](#o-que-o-teste-com-a-ia-real-ensinou)
- [Testes](#testes)
- [Custo e limites](#custo-e-limites)
- [Privacidade](#privacidade)
- [Relação com a AIF-C01](#relação-com-a-aif-c01)
- [Rodar e mudar](#rodar-e-mudar)

## O que dá para fazer

| Modo | Para que serve |
|---|---|
| **Perguntar** | Pergunta livre. A resposta traz as fontes, e os arcos do pulsar que acendem são os trechos usados. |
| **Comparar vaga** | A pessoa cola a descrição da vaga. O chat separa o que aparece em trabalho ou projeto, o que é estudo e o que não aparece. |
| **Tentar enganar** | Convida a testar os limites: pedir para inventar experiência, mudar as instruções ou revelar dados. |

Em toda resposta há **Ver os bastidores**, com as etapas, os trechos mais parecidos, os tokens, o tempo e o texto enviado ao modelo.

## O caminho de uma pergunta

```mermaid
flowchart TD
  P[Pergunta] --> D[Esconder e-mail, telefone, CPF e cartão]
  D --> G{Alguma regra de proteção?}
  G -- sim --> B[Bloqueio com o motivo]
  G -- não --> L{Assunto delicado, conversa simples<br>ou tecnologia que não aparece?}
  L -- sim --> R1[Resposta no navegador]
  L -- não --> N[Função na Cloudflare]
  N --> E[Busca por significado e por palavra]
  E --> M[Modelo escreve com os trechos]
  M --> C{Conferência frase a frase}
  C -- passou --> R2[Resposta com fontes]
  C -- nada passou --> R3[Resposta pronta]
  N -- erro ou limite do dia --> R3
```

1. **Dados pessoais.** Saem do texto ainda no navegador.
2. **Proteção de entrada.** Regras barram tentativa de mudar instruções, pedido para exagerar, dado de cliente e assunto pessoal. Pergunta barrada não chega ao modelo.
3. **Busca (RAG).** A base tem 34 trechos. A busca junta três fontes: significado (embeddings `bge-m3`), palavra (BM25 com sinônimos) e os trechos ligados às respostas escritas à mão.
4. **Modelo.** O `mistral-small-3.1-24b-instruct` recebe as instruções, até 8 trechos numerados e a pergunta. Cada trecho leva um rótulo: trabalho, projeto próprio, estudo ou em curso. Quando existe uma resposta escrita à mão para o assunto, ela vai junto como guia, com as fontes: dá os fatos certos, e a IA adapta ao que foi perguntado.
5. **Conferência.** Um código comum, sem IA, lê a resposta e corta a frase que:
   - não cita fonte ou cita uma que não existe;
   - tem número ou tecnologia que não está no trecho citado;
   - conta estudo como experiência, ou trabalho como estudo;
   - dá ao Felipe o crédito de outra pessoa, como a correção feita pelo desenvolvimento;
   - diz que a faculdade já terminou;
   - está em primeira pessoa.
6. **Plano B.** Se a nuvem falhar ou o uso grátis do dia acabar, a página responde com as respostas prontas e avisa.

## Comparar vaga

Cole o **texto** da vaga. O chat não abre links. A comparação roda inteira no navegador, então o texto da vaga não é enviado a lugar nenhum.

Ele reconhece uma lista fixa de tecnologias e exigências comuns; o que estiver fora dela não aparece no resultado. Não há porcentagem nem nota: a decisão sobre uma pessoa deve ser de outra pessoa.

## Decisões do projeto

| Decisão | Motivo |
|---|---|
| Só material público | A base é cópia do portfólio, e um teste confere frase por frase. Não há nada a vazar. |
| Conferência por código, não por outra IA | Regra simples dá sempre o mesmo resultado, não custa nada e pode ser testada. |
| Guardar os vetores na memória | São 34 trechos. Um banco vetorial seria mais uma peça para manter sem ganho. |
| Responder sem IA quando dá | Economiza o limite do dia e evita erro em pergunta simples. |
| Resposta fixa nos assuntos delicados | Anos de experiência, experiência com IA, certificação, pontos fracos e por que contratar: um erro ali pesaria demais. |
| Dizer "não encontrei" | Para um recrutador, resposta inventada é pior que nenhuma. |

## O que o teste com a IA real ensinou

O projeto foi testado primeiro com uma IA simulada e tudo passava. Com o modelo de verdade apareceram erros que a simulação não mostrava:

| O que o modelo fez | O que mudou |
|---|---|
| Colocou a citação depois do ponto final, e a conferência deixou respostas vazias | A conferência passou a aceitar as duas posições |
| Disse "já trabalhou com nuvem híbrida", que é estudo | Trechos ganharam rótulo, e a frase que confunde os dois é cortada |
| Disse "é formado, com conclusão prevista para 2027" | A faculdade é marcada como em curso, com regra própria |
| Disse que o Bedrock foi só estudado, quando foi usado em projeto próprio | Prática e estudo viraram trechos separados, e a conferência corta também a frase que diminui |
| Disse "já corrigiu falhas no crossdocking"; ele achou a causa, e o desenvolvimento corrigiu | A frase é cortada, e a instrução explica a diferença |
| Calculou "4 anos de experiência" por conta própria | A conferência cortou; o assunto passou a ter resposta fixa |
| Copiou um verbo em primeira pessoa | A frase é cortada |

Cada erro virou um teste.

## Testes

| Comando | O que confere |
|---|---|
| `node testes/conferir-base.mjs` | Toda frase da base existe no portfólio (espera o repositório dele em `../github-perfil/site`) |
| `node testes/avaliar.mjs` | 75 perguntas no caminho sem IA, a comparação de vaga e o link colado |
| `node testes/nuvem.mjs` | 25 testes da função e da conferência, com IA simulada |
| `node testes/avaliar-ia.mjs <endereço>` | 54 perguntas na função publicada, com o modelo real |

**Resultado com o modelo real, em 26/12/2026:** 52 de 54 perguntas como esperado, e metade respondeu em até 1,3 segundo. As duas diferenças: a resposta sobre experiência com IA deixou de fora o Mente em Galáxia (o assunto passou a ter resposta fixa), e "O que é crossdocking?" ficou sem resposta, porque o portfólio não explica o termo. Lendo as respostas uma a uma, apareceram mais dois exageros que a contagem não pegava; depois da correção, as 5 perguntas afetadas foram repetidas e saíram certas.

Parte dessas perguntas foi usada para ajustar as regras, então o número não garante o mesmo acerto em perguntas novas.

## Custo e limites

O projeto usa só o plano grátis da Cloudflare (Workers Free e Workers AI), sem cartão cadastrado. São 10.000 neurons por dia, o que dá cerca de 300 perguntas (estimativa). Ao acabar, a Cloudflare recusa o pedido em vez de cobrar.

Outros freios: 8 perguntas por minuto por visitante, 400 letras por pergunta, 260 tokens por resposta, e a função só atende a página do chat.

**O que ele não faz bem:**
- depende do que está escrito no portfólio; o que não está lá, ele não sabe;
- as regras de proteção pegam as formas comuns de ataque, não todas;
- a conferência compara fonte, número, tecnologia e tipo de experiência, mas não entende o sentido completo da frase. Por isso as fontes ficam à vista.

## Privacidade

O chat não guarda conversas, não usa cookies e não registra a pergunta. E-mail, telefone, CPF e cartão são escondidos antes de sair do navegador. As perguntas que precisam de IA são processadas na Cloudflare.

## Relação com a AIF-C01

| Domínio da prova | Onde aparece aqui |
|---|---|
| Fundamentos de IA e ML | Embeddings, similaridade e avaliação com casos de teste |
| Fundamentos de IA generativa | Tokens, contexto, temperatura e alucinação |
| Aplicações de modelos de base | RAG, engenharia de prompt e escolha de modelo por custo e qualidade |
| IA responsável | Fontes à vista, recusa quando não sabe e nenhuma nota para a pessoa |
| Segurança, conformidade e governança | Guardrails, dados pessoais escondidos, limite de uso e origem permitida |

Na AWS, as peças equivalentes seriam Lambda (função), Amazon Bedrock (modelo e embeddings), Bedrock Knowledge Bases (busca) e Bedrock Guardrails (proteção).

## Rodar e mudar

Precisa só do Node 20 ou mais novo; o projeto não tem dependências.

```
npx serve site
```

| Para mudar | Arquivo |
|---|---|
| O que o chat sabe | `site/nucleo/base.js` |
| As instruções da IA | `site/nucleo/instrucoes.js` |
| O que é bloqueado | `site/nucleo/guarda.js` |
| O que é cortado da resposta | `site/nucleo/conferir.js` |
| As respostas prontas | `site/nucleo/prontas.js` |
| O modelo e o ritmo | `nuvem/wrangler.jsonc` |

Mude uma coisa por vez, rode `npm run testar` e só depois publique a função, com `npx wrangler deploy` dentro de `nuvem/`.
