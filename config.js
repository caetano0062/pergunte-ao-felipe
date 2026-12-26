// Endereço da função na nuvem. Vazio = o chat usa só as respostas locais.
const PUBLICADA = 'https://pergunte-ao-felipe.caetano-bastos.workers.dev';
// No computador, ?api=http://localhost:4191 testa com a nuvem simulada.
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
export const API = (LOCAL && new URLSearchParams(location.search).get('api')) || PUBLICADA;
