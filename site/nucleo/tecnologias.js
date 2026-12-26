// O que o material mostra sobre cada tecnologia. nivel: 'uso' (trabalho ou projeto),
// 'estudo' (curso ou programa) ou ausente (não aparece). prova: trecho e frase da base.
import { plano } from './texto.js';
const T = (nome, re, nivel, id, frase = 0) => ({ nome, re: new RegExp(`(^|[^a-z0-9.])(?:${re})(?![a-z0-9+#])`), nivel, prova: id && { id, frase } });
const U = 'uso', E = 'estudo';

export const TECNOLOGIAS = [
  T('PostgreSQL', 'postgres(?:ql)?|psql', U, 'ferramentas', 0), T('SQL', 'sql|t-sql|pl/?sql', U, 'rotina', 1),
  T('Integrações entre sistemas', 'integracoes|integracao (?:de|entre|com) (?:sistemas|apis|erps?)', U, 'integracoes', 3),
  T('WMS', 'wms|gestao de armazens?', U, 'kaizen', 1), T('ERP', 'erps?', U, 'kaizen', 1),
  T('Winthor', 'winthor', U, 'ferramentas', 2), T('Sankhya', 'sankhya', U, 'ferramentas', 2), T('Protheus', 'protheus|totvs', U, 'fortbras', 1),
  T('Node.js', 'node(?:\\.?js)?', U, 'nodeapi', 1), T('TypeScript', 'typescript|ts', U, 'cinemaapi', 1), T('Express', 'express(?:\\.?js)?', U, 'nodeapi', 1),
  T('NestJS', 'nest(?:\\.?js)?', U, 'cinemaapi', 1), T('TypeORM', 'typeorm', U, 'nodeapi', 1), T('Prisma', 'prisma', U, 'cinemaapi', 1),
  T('APIs REST', 'api(?:s)?(?: rest(?:ful)?)?|rest(?:ful)?', U, 'nodeapi', 0), T('JWT', 'jwt', U, 'nodeapi', 0), T('Swagger', 'swagger|openapi', U, 'cinemaapi', 0),
  T('Java', 'java', U, 'ferramentas', 1), T('Python', 'python', U, 'galaxia', 2), T('PyTorch', 'pytorch', U, 'galaxia', 2),
  T('C#', 'c#|c sharp', U, 'juman', 2), T('Unity', 'unity', U, 'juman', 2), T('WebGL', 'webgl', U, 'galaxia', 2),
  T('Amazon Bedrock', 'bedrock', U, 'pratica-aws', 0), T('Amazon EC2', 'ec2', U, 'pratica-aws', 0),
  T('Atendimento e suporte', 'suporte(?: tecnico| ao cliente| n[123])?|help ?desk|service desk|atendimento', U, 'ferramentas', 3),
  T('Relatórios', 'relatorios?', U, 'entregas', 0), T('Regras de negócio', 'regras? de negocio', U, 'rotina', 2),
  T('Infraestrutura de TI', 'infraestrutura(?: de ti)?', U, 'fortbras', 1), T('AutoCAD', 'autocad', U, 'metacom', 1),
  T('AWS', 'aws|amazon web services', E, 'cursos-aws', 0), T('IA generativa', 'ia generativa|genai|gen ai|generative ai|llms?|modelos de linguagem', E, 'jornada', 0),
  T('Machine Learning', 'machine learning|aprendizado de maquina|ml', E, 'cursos-aws', 5), T('Agentes de IA', 'agentes? de ia|ai agents?', E, 'cursos-aws', 4),
  T('AWS Lambda', 'lambda', E, 'pratica-aws', 1), T('Amazon S3', 's3', E, 'topicos-nuvem', 0), T('IAM', 'iam', E, 'topicos-nuvem', 1),
  T('CloudWatch', 'cloudwatch', E, 'topicos-nuvem', 2), T('SQS e EventBridge', 'sqs|eventbridge', E, 'pratica-aws', 1), T('VPC', 'vpc', E, 'pratica-aws', 1),
  T('Computação em nuvem', 'cloud(?: computing)?|computacao em nuvem|nuvem', E, 'topicos-nuvem', 0),
  T('HTML', 'html5?', E, 'cursos-web', 0), T('CSS', 'css3?', E, 'cursos-web', 1),
  ...[['JavaScript', 'javascript|js'], ['React', 'react(?:\\.?js)?'], ['Angular', 'angular(?:js)?'], ['Vue', 'vue(?:\\.?js)?'], ['Next.js', 'next\\.?js'], ['React Native', 'react native'],
    ['Flutter', 'flutter'], ['Kotlin', 'kotlin'], ['Swift', 'swift'], ['PHP', 'php|laravel'], ['Ruby', 'ruby(?: on rails)?'], ['Go', 'golang|linguagem go'], ['Rust', 'rust'],
    ['C++', 'c\\+\\+'], ['.NET', '(?:asp)?\\.net(?: core)?|dotnet'], ['Spring Boot', 'spring(?: boot)?'], ['Django', 'django'], ['Flask ou FastAPI', 'flask|fastapi'],
    ['Docker', 'docker|containers?'], ['Kubernetes', 'kubernetes|k8s|eks'], ['Terraform', 'terraform|infraestrutura como codigo|iac'], ['CI/CD', 'ci ?/ ?cd|jenkins|github actions|gitlab ci'],
    ['Azure', 'azure'], ['Google Cloud', 'gcp|google cloud'], ['Linux', 'linux'], ['Git', 'git'], ['MySQL', 'mysql|mariadb'], ['SQL Server', 'sql server'], ['Oracle', 'oracle'],
    ['MongoDB', 'mongo(?:db)?'], ['Redis', 'redis'], ['NoSQL', 'nosql'], ['DynamoDB', 'dynamo(?:db)?'], ['Kafka', 'kafka'], ['RabbitMQ', 'rabbitmq'], ['Spark', '(?:apache |py)?spark'],
    ['Databricks', 'databricks'], ['Snowflake', 'snowflake'], ['Airflow', 'airflow'], ['ETL', 'etl|elt'], ['Power BI', 'power ?bi'], ['Tableau', 'tableau'], ['Excel', 'excel'],
    ['Pandas', 'pandas'], ['TensorFlow', 'tensorflow'], ['LangChain', 'langchain|langgraph'], ['SageMaker', 'sagemaker'], ['Salesforce', 'salesforce'], ['SAP', 'sap'],
    ['Scrum e métodos ágeis', 'scrum|kanban|metodologias? ageis|metodos? ageis|agile'], ['Testes automatizados', 'testes? (?:automatizados?|unitarios?)|jest|cypress|selenium'],
    ['GraphQL', 'graphql'], ['Microsserviços', 'micros+ervicos?|microservices'], ['Espanhol', 'espanhol'], ['Figma', 'figma'],
  ].map(([nome, re]) => T(nome, re)),
];

export const reconhecer = (texto) => {
  let p = plano(texto);
  // Nomes compostos primeiro, para "SQL Server" não contar como SQL nem "React Native" como React.
  return [...TECNOLOGIAS].sort((a, b) => /server|nativ|scrum|agente/i.test(b.nome) - /server|nativ|scrum|agente/i.test(a.nome))
    .filter((t) => { if (!t.re.test(p)) return false; if (/SQL Server|React Native/.test(t.nome)) p = p.replace(new RegExp(t.re, 'g'), ' '); return true; });
};
