// Função na nuvem (Cloudflare Workers). Recebe a pergunta, busca por significado, chama o
// modelo e confere a resposta. Se algo falhar, a página usa a versão local.
// Não registra a pergunta em lugar nenhum.
import { TRECHOS } from '../../site/nucleo/base.js';
import { buscar } from '../../site/nucleo/busca.js';
import { proteger, esconderDados, LIMITE_PERGUNTA } from '../../site/nucleo/guarda.js';
import { conferirResposta } from '../../site/nucleo/conferir.js';
import { responder as responderLocal, guiaDe } from '../../site/nucleo/responder.js';
import { montarSistema } from '../../site/nucleo/instrucoes.js';

const LIMITE_SAIDA = 260;
let vetores = null; // trechos já convertidos; ficam na memória enquanto a função está quente

const norma = (v) => { const n = Math.hypot(...v) || 1; return v.map((x) => x / n); };
async function converter(env, textos) { return (await env.AI.run(env.MODELO_BUSCA, { text: textos })).data.map(norma); }

async function buscarPorSignificado(env, pergunta) {
  vetores ??= converter(env, TRECHOS.map((t) => `${t.titulo}. ${t.texto}`)).catch((e) => { vetores = null; throw e; });
  const [base, [q]] = await Promise.all([vetores, converter(env, [pergunta])]);
  return TRECHOS.map((t, i) => ({ id: t.id, nota: base[i].reduce((s, x, k) => s + x * q[k], 0) })).sort((a, b) => b.nota - a.nota);
}

export async function perguntar(env, entrada) {
  const { texto: pergunta } = esconderDados(entrada.trim().slice(0, LIMITE_PERGUNTA));
  const regra = proteger(pergunta);
  if (regra) return { tipo: 'bloqueio', regra: regra.nome };

  const inicio = Date.now(), porSignificado = await buscarPorSignificado(env, pergunta), msBusca = Date.now() - inicio;
  // Junta três buscas: as fontes da resposta escrita à mão, o significado (sinônimos) e a palavra (nomes próprios).
  const local = responderLocal(pergunta), deCasa = local.partes.flatMap((p) => p.fontes);
  const ids = [...new Set([...deCasa, ...porSignificado.slice(0, 5).map((a) => a.id), ...buscar(pergunta, 2).achados.map((a) => a.id)])].slice(0, 8);
  const r = await env.AI.run(env.MODELO, {
    messages: [{ role: 'system', content: montarSistema(ids, guiaDe(local)) }, { role: 'user', content: `Pergunta do visitante: ${pergunta}` }],
    max_tokens: LIMITE_SAIDA, temperature: Number(env.TEMPERATURA),
  });
  const bruta = r.response ?? r.choices?.[0]?.message?.content ?? '';
  const { naosei, partes, cortadas } = conferirResposta(String(bruta), ids);
  if (!naosei && !partes.length) return { tipo: 'falha', motivo: 'nada passou na conferência', cortadas, bruta: String(bruta) };
  return {
    tipo: naosei ? 'naosei' : 'resposta', partes, cortadas, ids, achados: porSignificado.slice(0, 5),
    modelo: env.MODELO.split('/').at(-1), temperatura: Number(env.TEMPERATURA), msBusca, ms: Date.now() - inicio,
    bruta: String(bruta), entrada: r.usage?.prompt_tokens ?? 0, saida: r.usage?.completion_tokens ?? 0,
  };
}

export default {
  async fetch(pedido, env) {
    const origem = pedido.headers.get('Origin'), livre = env.ORIGENS.split(',').includes(origem);
    const cab = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', Vary: 'Origin', ...(livre && { 'Access-Control-Allow-Origin': origem, 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Allow-Methods': 'POST' }) };
    const responder = (dados, status = 200) => new Response(JSON.stringify(dados), { status, headers: cab });
    if (!livre) return responder({ tipo: 'falha', motivo: 'origem' }, 403);
    if (pedido.method === 'OPTIONS') return new Response(null, { status: 204, headers: cab });
    if (pedido.method !== 'POST' || new URL(pedido.url).pathname !== '/perguntar') return responder({ tipo: 'falha', motivo: 'caminho' }, 404);
    const { success } = await env.FREIO.limit({ key: pedido.headers.get('CF-Connecting-IP') ?? 'sem-ip' });
    if (!success) return responder({ tipo: 'falha', motivo: 'ritmo' }, 429);
    let pergunta;
    try { const corpo = await pedido.text(); if (corpo.length > 4000) throw 0; ({ pergunta } = JSON.parse(corpo)); if (typeof pergunta !== 'string' || !pergunta.trim()) throw 0; } catch { return responder({ tipo: 'falha', motivo: 'pedido' }, 400); }
    try {
      const { bruta, ...r } = await perguntar(env, pergunta);
      return responder(origem.startsWith('http://') ? { ...r, bruta } : r); // o texto sem conferência só sai nos testes
    } catch (e) {
      const limite = /3036|daily free allocation/i.test(`${e?.code ?? ''} ${e?.message ?? e}`);
      console.log('falha', limite ? 'limite do dia' : e?.name); // nunca a pergunta
      return responder({ tipo: 'falha', motivo: limite ? 'limite' : 'modelo' }, 503);
    }
  },
};
