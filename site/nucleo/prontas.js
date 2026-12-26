// Respostas escritas à mão para as perguntas mais comuns, cada frase com sua fonte.
// Servem enquanto o chat está sem nuvem e, com ela, para guiar a IA e para quando o limite grátis do dia acabar.
import { plano } from './texto.js';
const LISTA = [
  [/^(oi+|ola|opa|e ai|bom dia|boa tarde|boa noite|hello|hi|obrigad\w|valeu)\b.{0,20}$/, [['Olá! Pergunte sobre a experiência, os projetos ou os estudos do Felipe. Também dá para colar uma vaga e comparar.']]],
  [/(por ?que|motivos?|razoes).{0,40}(contrat|escolh|chamar)|diferencia(l|is)/, [
    ['Essa decisão é sua, mas estes fatos ajudam. O Felipe investiga problemas do relato até a causa no banco e no código.', 'metodo'],
    ['Trabalha hoje com SQL e integrações entre ERP e WMS.', 'integracoes'], ['Ficou entre os 50 melhores participantes da Jornada Tech AWS.', 'jornada'], ['E tem projetos com o código aberto, como a CinemaAPI.', 'cinemaapi']]],
  [/\bstack\b|tecnologias|ferramentas/, [
    ['No trabalho: PostgreSQL, leitura de Java e TypeScript, e os ERPs Winthor e Sankhya.', 'ferramentas'], ['Em projetos: Node.js, Express, TypeORM e JWT.', 'nodeapi'], ['Também NestJS e Prisma.', 'cinemaapi'], ['Na AWS: EC2 e Bedrock.', 'pratica-aws']]],
  [/(lid|atend|cont)\w*.{0,15}(clientes?|usuarios? final)/, [['Sim. O Felipe é o elo entre o cliente, a operação do armazém e o desenvolvimento.', 'kaizen'], ['Atende por Zoho Desk e chat, e acompanha o caso até o cliente validar.', 'ferramentas']]],
  [/deploy|em producao|atualizacao de versao/, [['No trabalho, o Felipe testa as atualizações de versão em contingência e depois passa para produção.', 'rotina']]],
  [/cidade|onde (ele |o felipe )?(mora|fica)|localizacao/, [['O Felipe fica em Goiânia, GO.', 'ficha'], ['O material não fala de mudança nem de trabalho remoto.']]],
  [/(como|quem).{0,20}(funciona|te fez|voce (e|funciona))|o que (e|voce faz)( este| esse)? ?(chat|site|isso)/, [
    ['Eu procuro a sua pergunta no material público do Felipe e respondo só com o que encontro, mostrando a fonte. Se não achar, digo que não achei. Abra os bastidores para ver cada etapa.']]],
  [/(aif|certifica(cao|do|da) (da |na |em )?(aws|ai|ia|nuvem))|tem certificac/, [
    ['O programa da Jornada Tech AWS incluiu preparação para a AWS Certified AI Practitioner (AIF-C01).', 'topicos-ia'], ['O material não mostra essa certificação como concluída. O que aparece são cursos de AWS e IA com credencial.', 'cursos-aws']]],
  [/\b(aws|nuvem|cloud|amazon)\b/, [
    ['Na prática, o Felipe montou aplicações web próprias em EC2 para comparar modelos do Amazon Bedrock por tempo e qualidade de resposta.', 'pratica-aws'],
    ['Na Jornada Tech AWS, trilha de IA generativa, ficou entre os 50 melhores participantes.', 'jornada'], ['Também estudou EC2, S3, IAM e CloudWatch.', 'topicos-nuvem'],
    ['O material mostra AWS em estudo e projeto próprio, não em emprego.', 'pratica-aws']]],
  [/\b(ia|ai|inteligencia artificial|machine learning|llm|bedrock)\b/, [
    ['No portfólio está o Mente em Galáxia, que abre o GPT-2 por dentro e deixa ver o que acende em cada palavra.', 'galaxia'],
    ['Na AWS, o Felipe comparou modelos do Amazon Bedrock por tempo e qualidade de resposta.', 'pratica-aws'],
    ['No trabalho, usa IA como apoio na leitura do código e na análise dos casos.', 'ferramentas']]],
  [/\b(sql|banco|bancos|postgres\w*|consultas?|quer(y|ies))\b/, [
    ['Sim, SQL faz parte do trabalho atual: o Felipe cria e altera relatórios conforme a necessidade de cada cliente.', 'rotina'],
    ['Também ajusta as consultas das integrações entre ERP e WMS.', 'integracoes'], ['O banco é o PostgreSQL.', 'ferramentas'],
    ['Em um caso, ativou um trigger para conter valores que estouravam um campo e paravam a expedição.', 'caso-trigger']]],
  [/integrac|\berp\b|winthor|sankhya/, [
    ['O Felipe acompanha os dados nos dois sentidos: produtos, pedidos, cargas, notas e preços chegam do ERP, e separação, conferência e inventário voltam do WMS.', 'integracoes'],
    ['Os ERPs integrados são Winthor e Sankhya.', 'ferramentas'], ['Quando algo se perde no caminho, compara os dois sistemas e lê o código da integração para achar onde.', 'integracoes']]],
  [/(maior|dificil|desafi|complex|melhor|exemplo).{0,30}(problema|caso|bug|erro|desafio)|(problema|caso|bug|erro)s?.{0,30}(resolv|dificil|investig|complex)|desafio/, [
    ['Um bom exemplo: pedidos constavam como enviados ao ERP sem o ERP ter concluído, e isso bloqueava o faturamento.', 'caso-faturamento'],
    ['O Felipe rastreou a causa provável no código e sugeriu marcar o envio só depois da confirmação.', 'caso-faturamento'],
    ['Outro: a falha no crossdocking, reproduzida do início ao fim e já corrigida.', 'caso-crossdocking']]],
  [/como.{0,30}(resolve|investiga|analisa|pensa|lida|age)|metodo|passo a passo|raciocin/, [
    ['O caminho é entender o relato, separar um exemplo real e comparar o banco com o ERP.', 'metodo'], ['Depois, ler o código da rotina e reproduzir o cenário para confirmar a causa.', 'metodo'],
    ['O caso só termina com a validação do cliente.', 'metodo']]],
  [/\b(back ?end|apis?|node\w*|typescript|nestjs|programa(r|dor)?|(?<!linguagem de )programacao|codigo|desenvolv\w*|linguagens)\b/, [
    ['Em projetos próprios, o Felipe fez a NodeAPI, com Express, TypeORM e login por JWT.', 'nodeapi'], ['Fez também a CinemaAPI, com NestJS, Prisma e documentação em Swagger.', 'cinemaapi'],
    ['No trabalho, lê Java e TypeScript para achar a causa dos problemas.', 'ferramentas']]],
  [/projetos?|portfolio|github/, [
    ['São cinco no portfólio, contando este chat. NodeAPI: API REST de usuários e produtos.', 'nodeapi'], ['CinemaAPI: filmes, salas, sessões e ingressos.', 'cinemaapi'],
    ['Mente em Galáxia: o GPT-2 aberto por dentro.', 'galaxia'], ['Juman Byte: jogo 3D em grupo, com o combate feito pelo Felipe.', 'juman']]],
  [/(?<!medicina.*)(faculdade|gradua|formac|formad|universidade|estuda|diploma|superior)/, [['O Felipe cursa Engenharia de Software na UNIFAN, com conclusão prevista para 2027.', 'formacao']]],
  [/\bingles\b(?!:)|\benglish\b(?!:)|idioma/, [['O material mostra o British Council English Online em curso, sem informar o nível.', 'ingles']]],
  [/(fal|convers)(o|ar|amos) com (ele|o felipe)|contat|contrat(ar|o)|chamar|linkedin|entrevista|disponi/, [['O caminho é o LinkedIn. Disponibilidade e condições é melhor combinar direto com o Felipe.', 'contato']]],
  [/pontos? (fracos?|a melhorar)|falta|fraqueza|limitac|nao sabe/, [
    ['Pelo material, há três pontos a considerar. A graduação termina só em 2027.', 'formacao'], ['AWS aparece em estudo e projeto próprio, não em emprego.', 'pratica-aws'], ['O inglês está em curso.', 'ingles'],
    ['Para ver o que falta em uma vaga específica, use "Comparar vaga".']]],
  [/(tempo|anos|historico|trajetoria|carreira|anterior|antes|empresas?|empregos?)/, [
    ['Hoje: Analista de Sistemas e Dados WMS na Kaizen Solutions, desde nov 2025.', 'kaizen'], ['Antes: Analista de TI na Fortbras, de abr 2024 a nov 2025.', 'fortbras'],
    ['E Cadista na Metacom Telecomunicações, de ago 2021 a ago 2023.', 'metacom']]],
  [/quem e (ele|o felipe|felipe|voce)|resum|apresent|sobre (ele|o felipe)|perfil|o que (ele|o felipe) faz|cargo|atual|(faz|trabalha) hoje|dia a dia|rotina/, [
    ['Felipe Caetano é Analista de Sistemas e Dados WMS na Kaizen Solutions, em Goiânia.', 'ficha'],
    ['Faz a ligação entre o cliente, a operação do armazém e o desenvolvimento, investigando erros no banco e no código.', 'kaizen'],
    ['Cursa Engenharia de Software, com conclusão prevista para 2027.', 'formacao'], ['Ficou entre os 50 melhores participantes da Jornada Tech AWS.', 'jornada']]],
];
export const pronta = (pergunta) => { const p = plano(pergunta); return LISTA.find(([re]) => re.test(p))?.[1].map(([texto, fonte]) => ({ texto, fontes: fonte ? [fonte] : [] })) ?? null; };
// Aqui um erro da IA pesaria demais: com ou sem nuvem, vale a resposta escrita à mão.
export const DELICADAS = /certifica(cao|do|da)|\baif\b|contrat|pontos? (fracos?|a melhorar)|falta|fraqueza|(quantos|tempo|anos).{0,20}(experiencia|carreira)|experiencia.{0,20}\b(ia|ai|inteligencia)\b/;
export const TODAS = LISTA.map(([, f]) => f);
