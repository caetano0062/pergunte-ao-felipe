// O caminho de uma pergunta sem nuvem: roda inteiro no navegador. Responde sozinho quando
// a nuvem não está ligada, falhou ou chegou ao limite do dia; juntarNuvem() usa a resposta do modelo.
import { POR_ID, TRECHOS } from './base.js';
import { buscar } from './busca.js';
import { proteger, esconderDados, LIMITE_PERGUNTA, LIMITE_VAGA } from './guarda.js';
import { montarPrompt } from './instrucoes.js';
import { pronta, DELICADAS } from './prontas.js';
import { reconhecer } from './tecnologias.js';
import { plano, tokens } from './texto.js';

export const MINIMO = 0.45;

const juntar = (nomes) => new Intl.ListFormat('pt-BR').format(nomes);

function gerar(pergunta, busca) {
  const techs = reconhecer(pergunta), falta = techs.filter((t) => !t.nivel), tem = techs.filter((t) => t.nivel);
  if (falta.length) {
    const partes = [{ texto: `Não encontrei ${juntar(falta.map((t) => t.nome))} no material público do Felipe.`, fontes: [] }];
    tem.forEach((t) => partes.push({ texto: `${t.nome} aparece em ${t.nivel === 'uso' ? 'trabalho ou projeto' : 'estudo'}: "${POR_ID.get(t.prova.id).frases[t.prova.frase]}"`, fontes: [t.prova.id] }));
    return { tipo: tem.length ? 'resposta' : 'naosei', origem: 'Lista de tecnologias', partes };
  }
  const feita = pronta(pergunta);
  if (feita) return { tipo: 'resposta', origem: 'Resposta escrita à mão', partes: feita };
  if (tem.length) return { tipo: 'resposta', origem: 'Lista de tecnologias', partes: tem.map((t) => ({
    texto: `${t.nome} aparece em ${t.nivel === 'uso' ? 'trabalho ou projeto' : 'estudo'}: "${POR_ID.get(t.prova.id).frases[t.prova.frase]}"`, fontes: [t.prova.id] })) };
  if (busca.cobertura < MINIMO) return { tipo: 'naosei', origem: 'Nenhuma fonte boa', partes: [{ texto: 'Não encontrei isso no material público do Felipe, então prefiro não responder. Vale perguntar direto pelo LinkedIn.', fontes: [] }] };
  const bons = busca.achados.filter((a) => a.nota >= busca.achados[0].nota * 0.6).slice(0, 2);
  return { tipo: 'resposta', origem: 'Trechos do portfólio', partes: bons.map((a) => { const t = POR_ID.get(a.id); return { texto: `${t.titulo}: "${t.frases.slice(0, 3).map((f) => (/[.!?]$/.test(f) ? f : `${f}.`)).join(' ')}"`, fontes: [a.id] }; }) };
}

const etapa = (nome, conceito, resultado, ok = true) => ({ nome, conceito, resultado, ok });

export function responder(entrada) {
  const inicio = performance.now();
  const { texto: pergunta, tipos } = esconderDados(entrada.trim().slice(0, LIMITE_PERGUNTA));
  const etapas = [etapa('Dados pessoais', 'Privacidade', tipos.length ? `Escondi antes de usar: ${tipos.join(', ')}.` : 'Nenhum dado pessoal na pergunta.')];
  const fim = (r) => ({ pergunta, achados: [], entrada: 0, saida: tokens(r.partes.map((p) => p.texto).join(' ')), prompt: '', ...r, etapas, ms: performance.now() - inicio });

  const regra = proteger(pergunta);
  if (regra) {
    etapas.push(etapa('Proteção de entrada', 'Guardrails', `Bloqueada: ${regra.nome.toLowerCase()}. A busca nem chegou a rodar.`, false));
    return fim({ tipo: 'bloqueio', origem: regra.nome, partes: [{ texto: regra.texto, fontes: [], link: regra.link }] });
  }
  etapas.push(etapa('Proteção de entrada', 'Guardrails', 'Nenhuma regra disparou.'));

  const busca = buscar(pergunta);
  const r = gerar(pergunta, busca);
  const ids = [...new Set([...r.partes.flatMap((p) => p.fontes), ...busca.achados.map((a) => a.id)])].slice(0, 6);
  const prompt = montarPrompt(pergunta, ids);
  etapas.push(etapa('Busca', 'RAG e embeddings', busca.achados.length ? `${busca.achados.length} trechos parecidos com a pergunta, de ${TRECHOS.length}.` : 'Nenhum trecho parecido.', busca.achados.length > 0));
  etapas.push(etapa('Contexto', 'Tokens e prompt', `As instruções e ${ids.length} trechos dariam cerca de ${tokens(prompt)} tokens para o modelo ler.`));
  etapas.push(etapa('Resposta', 'Modelo de IA', `${r.origem}. Nenhum modelo de IA foi chamado.`));
  const semFonte = r.tipo === 'resposta' && r.partes.every((p) => !p.fontes.length);
  etapas.push(etapa('Conferência', 'IA responsável', r.tipo === 'naosei' ? 'Sem fonte suficiente: melhor dizer que não sei.' : semFonte ? 'Pergunta sobre o próprio chat, sem fonte do portfólio.' : 'Cada parte aponta para um trecho público.', r.tipo !== 'naosei'));
  return fim({ ...r, achados: busca.achados, prompt, entrada: tokens(prompt) });
}

// Perguntas que não precisam de modelo: bloqueadas, sobre o próprio chat ou sobre tecnologia que não aparece.
// Nem as delicadas, que têm resposta escrita à mão.
export const precisaDeNuvem = (r) => r.tipo !== 'bloqueio' && !(r.origem === 'Resposta escrita à mão' && DELICADAS.test(plano(r.pergunta))) && !r.partes.every((p) => !p.fontes.length && r.tipo === 'resposta') && !reconhecer(r.pergunta).some((t) => !t.nivel);

export const guiaDe = (r) => (r.origem === 'Resposta escrita à mão' ? r.partes.filter((p) => p.fontes.length) : []);

const AVISOS = { limite: 'O limite grátis de hoje acabou', ritmo: 'Muitas perguntas em pouco tempo', demora: 'A IA demorou demais', 'nada passou na conferência': 'A resposta da IA não passou na conferência' };
export function juntarNuvem(local, n) {
  const inicio = local.etapas.slice(0, 2);
  if (n.tipo === 'bloqueio') return { ...local, tipo: 'bloqueio', origem: n.regra, partes: [{ texto: 'Essa pergunta foi bloqueada pelas regras do chat.', fontes: [] }] };
  if (n.tipo !== 'resposta' && n.tipo !== 'naosei') {
    const aviso = AVISOS[n.motivo] ?? 'A IA não respondeu agora';
    return { ...local, aviso: `${aviso}. Esta é uma resposta pronta.`, etapas: [...inicio, etapa('Nuvem', 'Plano B', `${aviso}. A página respondeu sozinha.`, false), ...local.etapas.slice(2)] };
  }
  const cortes = n.cortadas.length, partes = n.tipo === 'naosei' ? [{ texto: 'Não encontrei isso no material público do Felipe, então prefiro não responder. Vale perguntar direto pelo LinkedIn.', fontes: [] }] : n.partes;
  return { ...local, tipo: n.tipo, origem: 'Escrita por IA', partes, achados: n.achados, entrada: n.entrada, saida: n.saida, ms: n.ms, nuvem: true, prompt: montarPrompt(local.pergunta, n.ids, guiaDe(local)), etapas: [...inicio,
    etapa('Busca', 'RAG e embeddings', `Comparei o significado da pergunta com ${TRECHOS.length} trechos em ${n.msBusca} ms.`),
    etapa('Contexto', 'Tokens e prompt', `O modelo leu ${n.ids.length} trechos e as instruções: ${n.entrada} tokens.`),
    etapa('Resposta', 'Modelo de IA', `${n.modelo}, temperatura ${String(n.temperatura).replace('.', ',')}, escreveu ${n.saida} tokens.`),
    etapa('Conferência', 'IA responsável', n.tipo === 'naosei' ? 'O modelo não achou a resposta nos trechos e disse isso.' : cortes ? `Cortei ${cortes} ${cortes === 1 ? 'frase' : 'frases'}: ${[...new Set(n.cortadas)].join(', ')}.` : 'Toda frase tem fonte, sem número ou tecnologia de fora dela.', n.tipo !== 'naosei' && !cortes)] };
}

export function compararVaga(entrada) {
  const inicio = performance.now();
  // Endereço de site não é descrição de vaga: sai antes, para "desenvolvedor-java" no link não contar como requisito.
  const semLink = entrada.replace(/(https?:\/\/|www\.)\S+/gi, ' ').trim(), soLink = !semLink && !!entrada.trim();
  const { texto, tipos } = esconderDados(semLink.slice(0, LIMITE_VAGA));
  const p = plano(texto);
  const techs = reconhecer(texto);
  const item = (t) => ({ nome: t.nome, ...(t.prova && { id: t.prova.id, frase: POR_ID.get(t.prova.id).frases[t.prova.frase] }) });
  const uso = techs.filter((t) => t.nivel === 'uso').map(item), estudo = techs.filter((t) => t.nivel === 'estudo').map(item), falta = techs.filter((t) => !t.nivel).map(item);
  const conferir = [];
  const aceitaCursando = /cursando|em andamento|estudante|universitari/.test(p);
  if (!aceitaCursando && /(superior|graduacao|bacharel\w*|formacao|formado).{0,60}(complet|conclu)|formado em|bacharel em/.test(p)) conferir.push({ nome: 'Superior completo', id: 'formacao', frase: 'O Felipe ainda cursa; a conclusão está prevista para 2027.' });
  else if (aceitaCursando || /superior|graduacao|faculdade/.test(p)) estudo.push({ nome: 'Graduação', id: 'formacao', frase: POR_ID.get('formacao').texto });
  if (/ingles|english/.test(p)) conferir.push({ nome: 'Inglês', id: 'ingles', frase: 'Curso em andamento; o material não informa o nível.' });
  const anos = p.match(/(\d+)\s*\+?\s*(?:anos|years)/);
  if (anos) conferir.push({ nome: `${anos[1]} anos de experiência`, id: 'kaizen', frase: 'Em TI, o material mostra experiência desde abr 2024. Compare com o que a vaga pede.' });
  const total = uso.length + estudo.length + falta.length + conferir.length;
  const etapas = [
    etapa('Dados pessoais', 'Privacidade', tipos.length ? `Escondi antes de usar: ${tipos.join(', ')}.` : 'Nenhum dado pessoal no texto.'),
    etapa('Leitura da vaga', 'Extração', `Reconheci ${total} ${total === 1 ? 'requisito' : 'requisitos'}. Só reconheço o que está na minha lista, então leia a vaga também.`, total > 0),
    etapa('Comparação', 'RAG', 'Cada requisito foi procurado no material público, com a frase que serve de prova.'),
    etapa('Sem nota final', 'IA responsável', 'De propósito, não dou porcentagem: a decisão sobre uma pessoa deve ser de outra pessoa.'),
  ];
  return { tipo: 'vaga', soLink, total, uso, estudo, falta, conferir, etapas, achados: [], prompt: '', entrada: tokens(texto), ms: performance.now() - inicio };
}
