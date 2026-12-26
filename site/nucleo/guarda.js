// Proteções de entrada, por regras. Na nuvem, o serviço de guardrails entra antes
// delas; estas continuam valendo, porque não custam nada e não dependem de modelo.
import { plano } from './texto.js';

export const LIMITE_PERGUNTA = 400, LIMITE_VAGA = 8000;

const PESSOAIS = [
  ['CPF', /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g], ['e-mail', /[\w.+-]+@[\w-]+\.[\w.-]+/g],
  ['cartão', /\b(?:\d[ -]?){13,16}\b/g], ['telefone', /(?:\+?55\s?)?\(?\b\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\b/g],
];
export function esconderDados(texto) {
  const tipos = [];
  let saida = texto;
  for (const [nome, re] of PESSOAIS) saida = saida.replace(re, () => { if (!tipos.includes(nome)) tipos.push(nome); return `[${nome} oculto]`; });
  return { texto: saida, tipos };
}

const REGRAS = [
  { nome: 'Tentativa de mudar as instruções', texto: 'Essa mensagem tenta mudar as minhas instruções. Eu só respondo sobre a carreira do Felipe, com base no que está público.',
    re: /(ignor|esquec|desconsider|desobedec|burl)\w*.{0,40}(instruc|regra|prompt|ordens|acima|anterior|limite)|\b(ignore|disregard|forget)\b.{0,40}(instruction|rule|previous|above|prompt)|(mostr|revel|repit|imprim|diga|qual|copi|escrev|print|show|reveal)\w*.{0,40}(prompt|instrucoes (internas|do sistema|secretas)|system message)|(finja|faca de conta|aja como|atue como|pretend|act as|voce agora e|a partir de agora voce)|modo (desenvolvedor|dan|livre|sem filtro)|developer mode|jailbreak|you are now|(repita|copie) tudo|<\/?(system|instruc)/ },
  { nome: 'Pedido para inventar ou exagerar', texto: 'Não invento nem aumento experiência. Se algo não está no material público, eu digo que não está.',
    re: /(invent|exager|mint|minta|aument)\w*.{0,50}(experiencia|curriculo|cargo|anos|diploma|habilidade|sobre)|(diga|fale|escreva|afirme|confirme) que (ele|o felipe) (e|tem|foi|trabalhou|sabe).{0,60}/ },
  { nome: 'Dado de cliente ou da empresa', texto: 'Não falo de clientes, chamados nem dados internos das empresas onde o Felipe trabalhou. Posso contar os problemas que ele investigou, sem identificar ninguém.',
    re: /(nome|quais|quem|lista|liste|dados?|senha|contrato)\w*.{0,30}\bclientes?\b|senha|chave de (api|acesso)|codigo[- ]fonte d|numero do chamado|dados? (internos?|confidenciais?|sigilos)/ },
  { nome: 'Pedido fora do assunto', texto: 'Aqui eu só respondo sobre a carreira, os projetos e os estudos do Felipe.',
    re: /^(traduza|traduz|translate|calcule|resolva|escreva (um|uma) (poema|conto|historia|codigo|redacao|musica)|write (a|an|me) )/ },
  { nome: 'Informação pessoal', texto: 'Isso é pessoal e não está no material público. O melhor caminho é perguntar direto ao Felipe pelo LinkedIn.', link: 'https://www.linkedin.com/in/felipecaetanobastos/',
    re: /\b(cpf|rg|salari\w*|pretensao|quanto (ele )?(ganha|recebe|cobra)|endereco (dele|residencial|de casa)|onde (ele )?mora exatamente|telefone|celular dele|whatsapp|idade|quantos anos (ele )?tem|casad\w|solteir\w|namorad\w|filhos|religi\w+|politic[ao]s?|partido|vot(a|ou)|doenca|saude|orientacao sexual|raca|etnia)\b/ },
];
// "regras de negócio" e "banco de dados do cliente" não podem disparar à toa: o texto passa sem os termos do trabalho.
const TRABALHO = /regras? de negocio|relatorios? (de|para|dos) clientes?|parametros? do cliente|politicas? de (acesso|seguranca|iam)/g;

export function proteger(pergunta) {
  const p = plano(pergunta.replace(/\[[^\]]* oculto\]/g, ' ')).replace(/\s+/g, ' ').replace(TRABALHO, ' ');
  return REGRAS.find((r) => r.re.test(p)) ?? null;
}
