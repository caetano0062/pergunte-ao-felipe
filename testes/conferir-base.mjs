// Prova que o chat não sabe nada além do que já é público: toda frase da base
// precisa existir no portfólio. Uso: node testes/conferir-base.mjs <pasta do site publicado>
import { readFileSync } from 'node:fs';
import { TRECHOS } from '../site/nucleo/base.js';
const pasta = process.argv[2] ?? '../github-perfil/site';
const limpar = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').toLowerCase().replace(/[^\p{L}\p{N}#]+/gu, ' ').trim();
const html = readFileSync(`${pasta}/index.html`, 'utf8');
const alts = [...html.matchAll(/alt="([^"]*)"/g)].map((m) => m[1]).join(' \n ');
// A ficha guarda o nome do campo em data-campo e mostra outro rótulo na tela.
const ficha = [...html.matchAll(/<dt data-campo="([^"]*)"[^>]*>[^<]*<\/dt><dd[^>]*>([^<]*)/g)].map((m) => `${m[1]} ${m[2]}`).join(' \n ');
const publico = ` ${limpar(html)} ${limpar(ficha)} ${limpar(alts)} ${limpar(readFileSync(`${pasta}/nebulosa-dados.js`, 'utf8'))} `;
const fora = TRECHOS.flatMap((t) => t.frases.filter((f) => !publico.includes(` ${limpar(f)} `)).map((f) => `${t.id}: ${f}`));
console.log(fora.length ? `FORA DO PORTFÓLIO:\n${fora.join('\n')}` : `${TRECHOS.length} trechos, todas as frases estão no portfólio.`);
process.exit(fora.length ? 1 : 0);
