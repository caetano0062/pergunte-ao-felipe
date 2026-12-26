export const plano = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const VAZIAS = new Set(('a o as os um uma uns umas de da do das dos em no na nos nas por para pra pro com sem e ou que se ao aos sua seu suas seus ' +
  'ele ela dele dela eu voce voces me te isso esse essa este esta qual quais quem como onde quando quanto quantos porque ja foi ser sao era tem ter ' +
  'tinha ha sobre mais muito pouco algum alguma alguns nao sim felipe caetano bastos fale fala falar conte conta diga dizer me mostre mostra ' +
  'sabe saber conhece conhecimento experiencia experiencias trabalha trabalhou trabalhar trabalho usa usou usar fez faz fazer feito coisa melhor pior bom boa ' +
  'the of and is are does what how with has have did his he do in to').split(' '));

// Raiz simples: sem acento, sem plural e só o começo da palavra.
const raiz = (p) => { const s = p.length > 3 ? p.replace(/(oes|aes)$/, 'ao').replace(/s$/, '') : p; return s.length > 6 ? s.slice(0, 6) : s; };
export const termos = (s) => (plano(s).match(/[a-z0-9#+]+/g) ?? []).filter((p) => p.length > 1 && !VAZIAS.has(p)).map(raiz);

// Estimativa usada só para mostrar a ideia de token (cerca de 4 letras cada).
export const tokens = (s) => Math.ceil(s.length / 4);
