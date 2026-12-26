// Nuvem simulada em http://localhost:4191. Abra o chat com ?api=http://localhost:4191
// "limite" na pergunta simula o fim do uso grátis do dia.
import { createServer } from 'node:http';
import funcao from '../nuvem/src/index.js';
import { criarAmbiente } from './ia-simulada.mjs';
const env = criarAmbiente(async (m) => {
  await new Promise((r) => setTimeout(r, 1400)); if (/limite/.test(m[1].content)) throw new Error('3036 daily free allocation');
  const [a, b] = [...m[0].content.matchAll(/^\[(\d)\] [^:]+: (.+?)(?=[.;,]|$)/gm)]; return `(simulada) ${a[2]} [${a[1]}]. (simulada) ${b[2]} [${b[1]}]. Ele é o melhor de todos.`;
});
createServer(async (q, s) => { let corpo = ''; for await (const c of q) corpo += c; const r = await funcao.fetch(new Request(`http://localhost:4191${q.url}`, { method: q.method, headers: q.headers, ...(corpo && { body: corpo }) }), env); s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(await r.text()); }).listen(4191, () => console.log('nuvem simulada na 4191'));
