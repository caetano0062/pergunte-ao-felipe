// Uma "IA" de mentira para testar o caminho todo sem conta e sem custo.
import { termos } from '../site/nucleo/texto.js';
const vetor = (s) => { const v = new Array(256).fill(0.001); termos(s).forEach((p) => { let h = 7; for (const c of p) h = (h * 31 + c.charCodeAt(0)) % 256; v[h] += 1; }); return v; };
export const criarAmbiente = (escrever, extra = {}) => ({
  MODELO: '@cf/teste/modelo-simulado', MODELO_BUSCA: 'busca', TEMPERATURA: '0.2', ORIGENS: 'https://caetano0062.github.io,http://localhost:4190,http://127.0.0.1:4190',
  FREIO: { limit: async () => ({ success: true }) },
  AI: { run: async (m, q) => (m === 'busca' ? { data: q.text.map(vetor) } : { response: await escrever(q.messages), usage: { prompt_tokens: 612, completion_tokens: 58 } }) }, ...extra,
});
