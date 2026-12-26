// Conferência da resposta do modelo: só passa frase com fonte válida e sem número ou
// tecnologia que não esteja no trecho citado, e sem estudo contado como experiência. É a última defesa contra invenção.
import { POR_ID } from './base.js';
import { reconhecer } from './tecnologias.js';
import { plano } from './texto.js';

const PRATICA = /\b(trabalh(a|ou|ava|ando)|experiencia|us(a|ou|ava)|utiliz(a|ou)|domina|atu(a|ou)|aplic(a|ou)|implement(a|ou)|administr(a|ou))\b/;
const ESTUDANDO = /\b(estud\w*|cursos?|curs(ou|a|ando)|fundamentos|programa|trainee|prepar\w*|aprend\w*|topicos?|certificac\w*)\b/;
const SO_ESTUDOU = /\b(lambda|sqs|eventbridge|cloudwatch|x ray|auto scaling|iam|vpc)\b/;
// A faculdade está em curso: nada de "formado", "formou-se" ou "estudou Engenharia".
const FORMADO = /\b(formad[oa]|formou|graduad[oa]|graduou|bacharel\w*|concluiu|terminou|estudou engenharia|diploma)\b/, EM_CURSO = /\b(curs(a|ando)|em curso|em andamento|ainda nao|nao e)\b/;
// Estudo e projeto próprio são verdade, mas não podem aparecer como emprego.
function exagero(frase, fontes) {
  const p = plano(frase), n = fontes.map((id) => POR_ID.get(id).natureza), so = (...x) => n.every((y) => x.includes(y));
  if (so('estudo') && PRATICA.test(p) && !ESTUDANDO.test(p)) return true;
  if (so('estudo') && SO_ESTUDOU.test(p) && !ESTUDANDO.test(p)) return true;
  return so('estudo', 'projeto próprio') && /\btrabalh(a|ou|ava|ando)\b/.test(p) && !/\b(projetos?|propri[oa]s?|jogo|grupo)\b/.test(p) && !ESTUDANDO.test(p);
}

// Nos casos, ele achou a causa e propôs a saída; a correção foi do desenvolvimento. E conhecer o processo do armazém não é executar o processo.
const alheio = (frase, fontes) => (fontes.every((id) => id.startsWith('caso-')) && /\b(corrigiu|consertou|implementou|programou)\b/.test(plano(frase))) || (fontes.every((id) => id === 'processos') && !/\bprocessos?\b/.test(plano(frase)));
// O contrário também engana: chamar de estudo o que foi feito em trabalho ou projeto.
const diminui = (frase, fontes) => /\bestud(a|ou|ava)\b/.test(plano(frase)) && fontes.every((id) => !/estudo|em curso/.test(POR_ID.get(id).natureza));

export function conferirResposta(bruta, ids) {
  const texto = bruta.replace(/<think>[\s\S]*?<\/think>/g, '').replace(/[*#`]/g, '')
    .replace(/([.!?])\s*((?:\[[\d,\s]+\]\s*)+)\.?/g, ' $2$1 ').trim(); // "Frase. [1]." vira "Frase [1]."
  if (/NAO_ENCONTREI/.test(texto)) return { naosei: true, partes: [], cortadas: [] };
  // Uma parte é uma frase e as citações que vêm logo depois do ponto dela.
  const frases = texto.match(/[^\n]+?(?:[.!?](?:\s*\[[\d,\s]+\])*(?=\s|$)|$)/gm) ?? [];
  const partes = [], cortadas = [];
  for (const f of frases) {
    const nums = [...f.matchAll(/\[([\d,\s]+)\]/g)].flatMap((m) => m[1].split(',').map(Number));
    const fontes = [...new Set(nums.map((n) => ids[n - 1]).filter(Boolean))];
    const limpa = f.replace(/\s*\[[\d,\s]+\]/g, '').replace(/^[\s•-]+/, '').replace(/\s+([.!?,])/g, '$1').trim();
    if (!/\p{L}{2}/u.test(limpa)) continue;
    const base = plano(fontes.map((id) => `${POR_ID.get(id).titulo} ${POR_ID.get(id).texto}`).join(' '));
    const motivo = !fontes.length ? 'sem fonte'
      : (limpa.match(/\d+/g) ?? []).some((n) => !new RegExp(`(?<!\\d)${n}(?!\\d)`).test(base)) ? 'número que não está na fonte'
        : reconhecer(limpa).some((t) => !t.re.test(base)) ? 'tecnologia que não está na fonte'
          : fontes.includes('formacao') && FORMADO.test(plano(limpa)) && !EM_CURSO.test(plano(limpa)) ? 'curso em andamento dito como concluído'
          : exagero(limpa, fontes) ? 'estudo contado como experiência'
            : alheio(limpa, fontes) ? 'trabalho de outra pessoa'
            : diminui(limpa, fontes) ? 'trabalho ou projeto contado como estudo'
            : /\b(eu|meus?|minhas?|sou|fiz|[a-z]{3,}ei)\b/.test(plano(limpa)) ? 'escrita em primeira pessoa' : null;
    if (motivo) cortadas.push(motivo); else if (!partes.some((p) => plano(p.texto) === plano(limpa))) partes.push({ texto: limpa, fontes });
  }
  return { naosei: false, partes: partes.slice(0, 5), cortadas };
}
