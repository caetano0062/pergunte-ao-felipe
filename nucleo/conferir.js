// Conferência da resposta do modelo: só passa frase com fonte válida e sem número ou
// tecnologia que não esteja no trecho citado. É a última defesa contra invenção.
import { POR_ID } from './base.js';
import { reconhecer } from './tecnologias.js';
import { plano } from './texto.js';

export function conferirResposta(bruta, ids) {
  const texto = bruta.replace(/<think>[\s\S]*?<\/think>/g, '').replace(/[*#`]/g, '').trim();
  if (/NAO_ENCONTREI/.test(texto)) return { naosei: true, partes: [], cortadas: [] };
  // Uma parte é uma frase e as citações que vêm logo depois do ponto dela.
  const frases = texto.match(/[^\n]+?(?:[.!?](?:\s*\[[\d,\s]+\])*(?=\s|$)|$)/gm) ?? [];
  const partes = [], cortadas = [];
  for (const f of frases) {
    const nums = [...f.matchAll(/\[([\d,\s]+)\]/g)].flatMap((m) => m[1].split(',').map(Number));
    const fontes = [...new Set(nums.map((n) => ids[n - 1]).filter(Boolean))];
    const limpa = f.replace(/\s*\[[\d,\s]+\]/g, '').replace(/^[\s•-]+/, '').trim();
    if (!limpa) continue;
    const base = plano(fontes.map((id) => `${POR_ID.get(id).titulo} ${POR_ID.get(id).texto}`).join(' '));
    const motivo = !fontes.length ? 'sem fonte'
      : (limpa.match(/\d+/g) ?? []).some((n) => !new RegExp(`(?<!\\d)${n}(?!\\d)`).test(base)) ? 'número que não está na fonte'
        : reconhecer(limpa).some((t) => !t.re.test(base)) ? 'tecnologia que não está na fonte' : null;
    if (motivo) cortadas.push(motivo); else partes.push({ texto: limpa, fontes });
  }
  return { naosei: false, partes: partes.slice(0, 5), cortadas };
}
