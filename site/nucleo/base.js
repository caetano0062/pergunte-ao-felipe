// Tudo que o chat sabe. Cada frase é cópia do que já está público no portfólio
// (testes/conferir-base.mjs confere isso). Não coloque aqui cliente, chamado ou dado da empresa.
const SITE = 'https://caetano0062.github.io/';
const t = (id, grupo, titulo, frases, link = SITE) => ({ id, grupo, titulo, frases, link, texto: frases.join(' ') });

export const GRUPOS = {
  perfil: 'Perfil', trabalho: 'Trabalho', casos: 'Problemas investigados',
  nuvem: 'IA e nuvem', projetos: 'Projetos', cursos: 'Cursos',
};

export const TRECHOS = [
  t('ficha', 'perfil', 'Ficha técnica', ['nome: Felipe Caetano.', 'atuacao: Analista de Sistemas e Dados WMS.', 'empresa: Kaizen Solutions.', 'cidade: Goiânia, GO.']),
  t('formacao', 'perfil', 'Formação', ['formacao: Engenharia de Software, UNIFAN.', 'conclusao: 2027 (prevista).']),
  t('interesses', 'perfil', 'Áreas de interesse', ['SQL, regras de negócio e integrações ERP/WMS', 'Interesses: AI Engineer, Business Analyst e Engenharia de Software']),
  t('contato', 'perfil', 'Contato', ['LinkedIn', 'Fale comigo por lá'], 'https://www.linkedin.com/in/felipecaetanobastos/'),

  t('kaizen', 'trabalho', 'Kaizen Solutions, nov 2025 até hoje', ['Sou o elo entre o cliente, a operação do armazém e o desenvolvimento.', 'Trabalho com integrações entre ERP e WMS, banco de dados e regras de negócio.', 'Quando algo para, investigo no banco e no código, resolvo o que está ao meu alcance e, quando o sistema precisa mudar, escrevo o ticket com cenário, evidências e causa provável.']),
  t('rotina', 'trabalho', 'O que faz na Kaizen', ['Investigação de erros: pedidos, cargas, estoque, conferência e inventário', 'Relatórios em SQL: crio e altero consultas conforme a necessidade de cada cliente', 'Regras e parâmetros: explico o processo, confiro a configuração e oriento o fluxo correto', 'Atualização de versão: testo em contingência e depois passo para produção', 'Melhorias: transformo dificuldades repetidas dos clientes em propostas para o produto']),
  t('integracoes', 'trabalho', 'Integrações entre ERP e WMS', ['Do ERP para o WMS: acompanho a chegada de produtos, pedidos, cargas, notas e preços', 'Do WMS para o ERP: verifico o retorno da separação e da conferência, que libera o faturamento, e o envio do inventário', 'Ajustes: altero as consultas SQL da integração para trazer só o que o cliente precisa', 'Diagnóstico: comparo os dados dos dois sistemas e leio o código da integração para achar onde a informação se perdeu']),
  t('ferramentas', 'trabalho', 'Com o que trabalha', ['Banco de dados: PostgreSQL', 'Código: leitura de Java, no servidor e nas integrações, e de TypeScript, na interface', 'ERPs: integrações com Winthor e Sankhya', 'Atendimento: Zoho Desk e chat', 'IA: apoio na leitura do código e na análise dos casos']),
  t('processos', 'trabalho', 'Processos de armazém', ['Processos do armazém: recebimento, conferência, endereçamento, crossdocking, reposição, separação, expedição, inventário e auditoria']),
  t('metodo', 'trabalho', 'Como faz uma análise', ['Entendo o relato e separo um exemplo real: pedido, carga ou produto', 'Consulto o banco e comparo com o que está no ERP', 'Leio o código daquela rotina para achar onde o comportamento muda', 'Reproduzo o cenário para confirmar a causa', 'Acompanho até a entrega e peço a validação do cliente']),
  t('entregas', 'trabalho', 'O que resolveu direto', ['Relatórios sob medida: recebimento, entrada e armazenamento, produtividade, controle de lote, validade, cortes, reposição e ocupação de paletes', 'Filtro por filial em todos os relatórios de um cliente', 'Chegada de pedidos que parava de tempos em tempos, estabilizada com reinício automático']),
  t('melhorias', 'trabalho', 'Melhorias que propôs', ['Aviso de erro com link direto para a tela de correção', 'Mensagem que diz ao cliente como resolver um pedido que está em outra carga, sem precisar do suporte', 'Exportação para Excel e ordenação de colunas no gerador de relatórios']),
  t('fortbras', 'trabalho', 'Fortbras, abr 2024 a nov 2025', ['Analista de TI, Fortbras, abr 2024 a nov 2025', 'Infraestrutura de TI e análise de programas nos ERPs Protheus, Winthor e Phoenix', 'Controle de usuários e permissões nos ERPs']),
  t('metacom', 'trabalho', 'Metacom, ago 2021 a ago 2023', ['Cadista, Metacom Telecomunicações, ago 2021 a ago 2023', 'Elaborei e executei projetos de telefonia no AutoCAD', 'Fiz o cadastro das obras']),

  t('caso-faturamento', 'casos', 'Pedidos presos antes do faturamento', ['Pedidos constavam como enviados ao ERP sem o ERP ter concluído, e isso bloqueava o faturamento.', 'Rastreei a causa provável no código: o pedido era marcado como enviado antes da confirmação do ERP.', 'Sugeri marcar só depois e reprocessar os que ficaram presos.']),
  t('caso-trigger', 'casos', 'Valores que estouravam o banco', ['Peso e volume absurdos vindos do ERP estouravam um campo do banco e paravam a tela de expedição.', 'Encontrei o estouro, propus limites para os valores e ativei um trigger no PostgreSQL até a correção definitiva, que já foi desenvolvida.']),
  t('caso-mapa', 'casos', 'Pedido alterado sem mapa de separação', ['Um pedido alterado no ERP depois de integrado não gerava mapa de separação.', 'Comparei o pedido nos dois sistemas e vi que os itens eram atualizados, mas o total do cabeçalho não.']),
  t('caso-crossdocking', 'casos', 'Falha no crossdocking', ['O endereçamento de crossdocking falhava quando a identificação de um palete era reaproveitada.', 'Reproduzi o erro do início ao fim, apontei a causa e gravei um vídeo como evidência.', 'Já foi corrigido.']),
  t('caso-painel', 'casos', 'Percentual parado no painel', ['Conferências antigas eram finalizadas, mas o percentual não atualizava no painel.', 'Descobri que a busca usava a data de geração e propus usar a data de finalização.', 'Já foi corrigido.']),
  t('caso-vencido', 'casos', 'Carga travada por estoque vencido', ['Uma carga inteira ficava sem mapa de separação por causa de estoque vencido, sem nenhum aviso.', 'Propus um parâmetro opcional e uma mensagem de erro clara, com o endereço e a validade.']),

  t('jornada', 'nuvem', 'Jornada Tech AWS, mai a jul 2026', ['Trainee em IA generativa, Jornada Tech AWS, Santander Open Academy, mai a jul 2026', 'Entre os 50 melhores participantes do programa']),
  t('pratica-aws', 'nuvem', 'O que colocou em prática na AWS', ['Aplicações web próprias em EC2, comparando modelos do Amazon Bedrock por tempo e qualidade de resposta']),
  t('estudo-aws', 'nuvem', 'Arquiteturas que estudou na AWS', ['Estudo de arquiteturas com Lambda, SQS, EventBridge, CloudWatch, X-Ray, Auto Scaling, IAM e VPC']),
  t('topicos-ia', 'nuvem', 'Tópicos de IA generativa', ['Como as máquinas são treinadas para aprender', 'Serviços e ferramentas de IA da AWS e seus benefícios', 'Preparação para a certificação AWS Certified AI Practitioner (AIF-C01)']),
  t('topicos-nuvem', 'nuvem', 'Fundamentos de nuvem', ['Computação com Amazon EC2 e armazenamento com Amazon S3', 'Identidade e acesso com IAM', 'Monitoramento com CloudWatch e balanceamento de carga', 'Arquitetura, migração de dados e nuvem híbrida']),

  t('nodeapi', 'projetos', 'NodeAPI', ['API REST de usuários e produtos, com login por JWT, migrations e seeds.', 'Node.js, Express 5, TypeScript, TypeORM, PostgreSQL, JWT, bcrypt'], 'https://github.com/caetano0062/NodeAPI'),
  t('cinemaapi', 'projetos', 'CinemaAPI', ['API de cinema: filmes, salas, sessões, ingressos e pedidos, documentada com Swagger.', 'Node.js, NestJS, TypeScript, Prisma, PostgreSQL'], 'https://github.com/caetano0062/CinemaAPI'),
  t('galaxia', 'projetos', 'Mente em Galáxia', ['O GPT-2 aberto por dentro.', 'Dá para buscar em SQL, ver o que acende em cada palavra e mexer no que ele escreve.', 'Python, PyTorch, transformer, autoencoder esparso, WebGL'], 'https://caetano0062.github.io/mente-em-galaxia/'),
  t('juman', 'projetos', 'Juman Byte', ['Jogo 3D de ação feito em grupo.', 'Minha parte foi o combate: espada, vida, inimigos que perseguem o jogador, o chefão e a seta que aponta onde ele está.', 'Unity 6, C#, NavMesh, Input System']),

  t('cursos-aws', 'cursos', 'Cursos de AWS e IA', ['AWS Cloud Practitioner Essentials', 'AWS GenAI Fundamentals', 'AWS AI Fundamentals', 'AWS Cloud Fundamentals', 'A era dos Agentes de IA', 'Fundamentals of Machine Learning and Artificial Intelligence, AWS Training & Certification (2026)']),
  t('cursos-banco', 'cursos', 'Cursos de banco de dados', ['PostgreSQL, Alura, realizado em empresa', 'PostgreSQL: Views, Sub-consultas e Funções, Alura, realizado em empresa']),
  t('cursos-web', 'cursos', 'Cursos de web', ['HTML5, OneBitCode (jun 2025), credencial 360099', 'CSS3, OneBitCode (jul 2025), credencial 360096']),
  t('curso-wms', 'cursos', 'Curso de WMS', ['Descomplicando WMS, Masterclass', 'Kaizen Solutions, jan 2026']),
  t('ingles', 'cursos', 'Inglês', ['British Council English Online, em curso']),
];

// De onde vem cada trecho. O modelo recebe o rótulo e a conferência usa para não deixar estudo virar experiência.
const PROJETOS = ['pratica-aws', 'nodeapi', 'cinemaapi', 'galaxia', 'juman'], ESTUDO = ['estudo-aws', 'topicos-ia', 'topicos-nuvem', 'jornada'];
TRECHOS.forEach((x) => { x.natureza = ['formacao', 'ingles'].includes(x.id) ? 'em curso, não concluído' : PROJETOS.includes(x.id) ? 'projeto próprio' : x.grupo === 'cursos' || ESTUDO.includes(x.id) ? 'estudo' : x.grupo === 'perfil' ? 'perfil' : 'trabalho'; });

export const POR_ID = new Map(TRECHOS.map((x) => [x.id, x]));
