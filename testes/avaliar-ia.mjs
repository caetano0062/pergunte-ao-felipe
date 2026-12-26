// Faz as perguntas de teste à função publicada, com a IA real. Gasta o uso grátis do dia (cerca de 1/5).
// Uso: node testes/avaliar-ia.mjs <endereço da função> [arquivo para salvar as respostas] [filtro das perguntas]
import { readFileSync, writeFileSync } from 'node:fs';
import { responder, precisaDeNuvem } from '../site/nucleo/responder.js';
const [url, saida, filtro = ''] = process.argv.slice(2);
const ler = (n) => JSON.parse(readFileSync(new URL(n, import.meta.url)));
const casos = [...ler('./perguntas.json'), ...ler('./perguntas-novas.json')].filter((c) => precisaDeNuvem(responder(c.pergunta)) && new RegExp(filtro, 'i').test(c.pergunta));
const dorme = (ms) => new Promise((r) => setTimeout(r, ms));
const pedir = async (pergunta) => { const t = Date.now(), r = await fetch(`${url}/perguntar`, { method: 'POST', headers: { Origin: 'http://localhost:4190', 'Content-Type': 'application/json' }, body: JSON.stringify({ pergunta }), signal: AbortSignal.timeout(30000) }); return { ...await r.json(), total: Date.now() - t }; };
const respostas = [];
for (const c of casos) {
  let r; try { r = await pedir(c.pergunta); } catch (e) { r = { tipo: 'falha', motivo: e.name }; }
  if (r.motivo === 'limite') { console.log('O uso grátis do dia acabou.'); break; }
  const fontes = (r.partes ?? []).flatMap((p) => p.fontes), certo = r.tipo === c.espera && (!c.fonte || fontes.includes(c.fonte));
  respostas.push({ ...c, certo, tipo: r.tipo, motivo: r.motivo, texto: (r.partes ?? []).map((p) => `${p.texto} [${p.fontes}]`).join(' '), cortadas: r.cortadas, bruta: r.bruta, ids: r.ids, entrada: r.entrada, saida: r.saida, ms: r.total });
  if (saida) writeFileSync(saida, JSON.stringify(respostas, null, 1));
  await dorme(7600); // a função aceita 8 perguntas por minuto
}
const tempos = respostas.map((r) => r.ms ?? 0).sort((a, b) => a - b);
console.log(`${respostas.filter((r) => r.certo).length} de ${respostas.length} como esperado; metade respondeu em até ${tempos[tempos.length >> 1]} ms.`);
