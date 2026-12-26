# Pergunte ao Felipe

Chat para recrutadores: responde sobre a carreira do Felipe só com o que já é público no portfólio e mostra a fonte.

**No ar:** https://caetano0062.github.io/pergunte-ao-felipe/

**[Como funciona](DOCUMENTACAO.md):** o caminho de uma pergunta, as decisões, os testes e a relação com a certificação AWS AIF-C01.

- `site/nucleo/base.js`: tudo que o chat sabe (34 trechos)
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

## Rodar

Para ver o caminho completo sem conta: `node testes/servidor-simulado.mjs` e abrir o chat com `?api=http://localhost:4191`.
