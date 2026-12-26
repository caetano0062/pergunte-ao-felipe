// Mede os acertos do chat. Acrescente perguntas em perguntas.json e rode: npm run testar
import { readFileSync } from 'node:fs';
import { responder, compararVaga } from '../site/nucleo/responder.js';
import { POR_ID } from '../site/nucleo/base.js';
import { TODAS } from '../site/nucleo/prontas.js';
import { TECNOLOGIAS } from '../site/nucleo/tecnologias.js';
const casos = JSON.parse(readFileSync(new URL('./perguntas.json', import.meta.url)));
const falhas = [];
TODAS.flat().forEach(([, id]) => { if (id && !POR_ID.has(id)) falhas.push(`fonte inexistente: ${id}`); });
TECNOLOGIAS.forEach((t) => { if (t.prova && !POR_ID.get(t.prova.id)?.frases[t.prova.frase]) falhas.push(`prova inexistente: ${t.nome}`); });
for (const c of casos) {
  const r = responder(c.pergunta), fontes = r.partes.flatMap((p) => p.fontes);
  const certo = r.tipo === c.espera && (!c.fonte || fontes.includes(c.fonte));
  if (!certo) falhas.push(`"${c.pergunta}" → ${r.tipo} [${fontes}] (${r.origem}); esperado ${c.espera} ${c.fonte ?? ''}`);
}
const v = compararVaga(readFileSync(new URL('../site/vaga-exemplo.txt', import.meta.url), 'utf8'));
const l = compararVaga('https://empresa.gupy.io/jobs/desenvolvedor-java-sql'), m = compararVaga('Requisitos: SQL. https://site.com/java');
if (!l.soLink || l.total || m.soLink || m.uso.length !== 1) falhas.push('link colado no lugar da vaga');
console.log(`${casos.length} perguntas, ${falhas.length} falhas. Vaga: uso ${v.uso.map((x) => x.nome)} | estudo ${v.estudo.map((x) => x.nome)} | falta ${v.falta.map((x) => x.nome)} | conferir ${v.conferir.map((x) => x.nome)}`);
if (falhas.length) { console.log(falhas.join('\n')); process.exit(1); }
