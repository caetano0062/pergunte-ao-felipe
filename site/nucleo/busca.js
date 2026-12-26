// Busca por palavras (BM25) com sinônimos. Na nuvem, esta etapa vira busca por
// significado (embeddings); a saída continua a mesma: trechos com nota.
import { TRECHOS } from './base.js';
import { termos } from './texto.js';

const SINONIMOS = [
  ['nuvem', 'cloud', 'aws'], ['ia', 'inteligencia', 'generativa', 'ai'], ['banco', 'postgresql', 'sql', 'consulta', 'query'],
  ['faculdade', 'formacao', 'graduacao', 'universidade', 'unifan', 'estuda', 'diploma'], ['armazem', 'wms', 'logistica', 'deposito'],
  ['jogo', 'game', 'unity'], ['integracao', 'erp'], ['contato', 'linkedin', 'contratar', 'chamar'], ['ingles', 'english', 'idioma'],
  ['curso', 'certificado', 'treinamento', 'credencial'], ['bug', 'erro', 'falha', 'problema', 'defeito'], ['relatorio', 'consulta'],
  ['certificacao', 'aif'], ['cidade', 'mora', 'goiania'], ['modelo', 'gpt', 'transformer'], ['melhoria', 'proposta', 'ideia'],
  ['permissao', 'acesso', 'iam'], ['backend', 'api', 'node'],
].map((g) => g.flatMap(termos));

const K = 1.3, B = 0.6;
const docs = TRECHOS.map((t) => {
  const lista = [...termos(t.titulo), ...termos(t.titulo), ...termos(t.texto)];
  const freq = new Map(); lista.forEach((x) => freq.set(x, (freq.get(x) ?? 0) + 1));
  return { t, freq, tam: lista.length };
});
const media = docs.reduce((s, d) => s + d.tam, 0) / docs.length;
const idf = (x) => { const n = docs.filter((d) => d.freq.has(x)).length; return Math.log(1 + (docs.length - n + 0.5) / (n + 0.5)); };

export function buscar(pergunta, quantos = 4) {
  const base = [...new Set(termos(pergunta))];
  // Cada termo da pergunta vale por ele mesmo ou, com desconto, por um sinônimo.
  const grupos = base.map((x) => [[x, 1], ...SINONIMOS.filter((g) => g.includes(x)).flat().filter((y) => y !== x).map((y) => [y, 0.6])]);
  const peso = grupos.map(([[x]]) => idf(x));
  const total = peso.reduce((s, p) => s + p, 0) || 1;
  const nota = (d, x) => { const f = d.freq.get(x); return f ? idf(x) * (f * (K + 1)) / (f + K * (1 - B + B * d.tam / media)) : 0; };
  const lista = docs.map((d) => {
    let soma = 0, coberto = 0;
    grupos.forEach((g, i) => {
      const [melhor, fator] = g.reduce(([m, k], [x, p]) => { const n = nota(d, x) * p; return n > m ? [n, p] : [m, k]; }, [0, 0]);
      soma += melhor; if (melhor) coberto += peso[i] * fator;
    });
    return { id: d.t.id, nota: soma, cobertura: coberto / total };
  }).filter((r) => r.nota > 0).sort((a, b) => b.nota - a.nota).slice(0, quantos);
  return { termos: base, achados: lista, cobertura: Math.max(0, ...lista.map((r) => r.cobertura)) };
}
