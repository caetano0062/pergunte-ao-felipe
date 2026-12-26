# Pergunte ao Felipe

Chat para recrutadores: responde sobre a carreira do Felipe só com o que já é público no portfólio e mostra a fonte.

**No ar:** https://caetano0062.github.io/pergunte-ao-felipe/

**Estado:** a página responde sem modelo de IA, com busca BM25 e respostas revisadas à mão. A função da nuvem está pronta e testada com uma IA simulada; ainda não foi ligada.

- `site/nucleo/base.js`: tudo que o chat sabe (33 trechos)
- `site/nucleo/guarda.js`: o que é bloqueado
- `site/nucleo/prontas.js`: respostas escritas à mão
- `site/nucleo/responder.js`: o caminho da pergunta sem nuvem
- `site/nucleo/instrucoes.js`: as instruções que a IA recebe
- `site/nucleo/conferir.js`: corta frase sem fonte ou com número ou tecnologia que não está nela
- `nuvem/`: a função que roda na Cloudflare (Workers e Workers AI)
- `site/config.js`: endereço da função; vazio, o chat usa só as respostas locais
- `testes/perguntas.json`: perguntas de teste; acrescente as suas

```
npm run testar
```

O teste espera o repositório do portfólio em `../github-perfil/site` e confere se cada frase da base existe no portfólio e se cada pergunta recebe o tipo de resposta e a fonte esperados.
As perguntas foram usadas para ajustar as regras, então acertar todas não garante acerto em perguntas novas.

## Custo zero

Usar só o plano grátis da Cloudflare (Workers Free), sem cartão: 10.000 neurons por dia. Estimativa com o modelo atual: cerca de 300 perguntas por dia.
Ao acabar, a Cloudflare devolve erro em vez de cobrar, e a página responde com as respostas locais. Não assinar o Workers Paid, que cobra o excedente.

## Ligar a IA

1. Criar a conta grátis em https://dash.cloudflare.com/sign-up e confirmar o e-mail.
2. Nesta pasta: `npx wrangler login` e autorizar no navegador.
3. Em `nuvem/`: `npx wrangler deploy` (publica a função; só com o OK do Felipe).
4. Pôr o endereço em `site/config.js`, rodar as perguntas de teste com a IA real e comparar modelos.

Para ver o caminho completo sem conta: `node testes/servidor-simulado.mjs` e abrir o chat com `?api=http://localhost:4191`.
