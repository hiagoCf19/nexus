import { Project, Requirement, User, Task, Documentation } from '../types';

const MOCK_PROJECTS: Project[] = [
  {
    id: '1',
    title: 'Redesign da Plataforma',
    description: 'Atualização completa da interface do usuário seguindo o novo design system Neon.',
    status: 'active',
    progress: 75,
    teamSize: 4,
    pendingDeliverables: 3,
    isOwner: true,
    tags: ['UI/UX', 'Frontend'],
    dueDate: '2024-04-15'
  },
  {
    id: '2',
    title: 'Integração de Pagamentos',
    description: 'Implementação de gateway de pagamento e fluxo de checkout transparente.',
    status: 'on_hold',
    progress: 30,
    teamSize: 2,
    pendingDeliverables: 0,
    isOwner: false,
    tags: ['Backend', 'Fintech'],
    dueDate: '2024-05-20'
  },
  {
    id: '3',
    title: 'App Mobile iOS',
    description: 'Desenvolvimento nativo da versão iOS do aplicativo principal.',
    status: 'active',
    progress: 45,
    teamSize: 6,
    pendingDeliverables: 5,
    isOwner: true,
    tags: ['Mobile', 'Swift'],
    dueDate: '2024-06-01'
  },
  {
    id: '4',
    title: 'Migração de Banco de Dados',
    description: 'Migração dos dados de usuários para nova arquitetura distribuída.',
    status: 'completed',
    progress: 100,
    teamSize: 3,
    pendingDeliverables: 0,
    isOwner: false,
    tags: ['DevOps', 'Data'],
    dueDate: '2024-03-10'
  },
  {
    id: '5',
    title: 'Campanha de Marketing Q2',
    description: 'Planejamento e execução da campanha de lançamento das novas features.',
    status: 'active',
    progress: 10,
    teamSize: 5,
    pendingDeliverables: 8,
    isOwner: true,
    tags: ['Marketing', 'Growth'],
    dueDate: '2024-04-30'
  },
  {
    id: '6',
    title: 'Painel Administrativo',
    description: 'Ferramentas internas para gestão de usuários e métricas do sistema.',
    status: 'active',
    progress: 60,
    teamSize: 2,
    pendingDeliverables: 1,
    isOwner: false,
    tags: ['Frontend', 'Internal'],
    dueDate: '2024-05-05'
  }
];

const MOCK_USERS: User[] = [
  { id: '1', name: 'Alex Builder', email: 'alex@nexus.pm' },
  { id: '2', name: 'Sarah Engineer', email: 'sarah@nexus.pm' },
  { id: '3', name: 'John Doe', email: 'john@nexus.pm' },
  { id: '4', name: 'Maria Silva', email: 'maria@nexus.pm' },
];

const MOCK_TASKS: Task[] = [
  {
    id: 't1',
    title: 'Configurar Tailwind Config',
    description: 'Adicionar cores do tema neon e fontes customizadas.',
    status: 'completed',
    responsibleId: '1',
    estimateHours: 4
  },
  {
    id: 't2',
    title: 'Criar componentes base',
    description: 'Botões, Inputs e Cards.',
    status: 'in_progress',
    responsibleId: '2',
    estimateHours: 12
  }
];

const MOCK_REQUIREMENTS: Requirement[] = [
  {
    id: 'r1',
    projectId: '1',
    title: 'Implementar Dark Mode',
    complexity: 'medium',
    stack: 'frontend',
    type: 'Funcional',
    status: 'execution',
    requestDate: '2024-03-01',
    startDate: '2024-03-05',
    estimatedEndDate: '2024-03-20',
    completionPercentage: 60,
    createdBy: MOCK_USERS[0],
    stakeholders: [MOCK_USERS[1], MOCK_USERS[2]],
    problem: 'Usuários reclamam de cansaço visual à noite.',
    objective: 'Permitir alternância de tema.',
    expectedResult: 'Sistema com temas claro e escuro persistentes.',
    acceptanceCriteria: ['Botão de toggle no header', 'Persistência no LocalStorage'],
    tasks: MOCK_TASKS
  },
  {
    id: 'r2',
    projectId: '1',
    title: 'Otimização de Assets',
    complexity: 'low',
    stack: 'frontend',
    type: 'Não-funcional',
    status: 'completed',
    requestDate: '2024-02-15',
    startDate: '2024-02-16',
    estimatedEndDate: '2024-02-28',
    completionDate: '2024-02-27',
    completionPercentage: 100,
    createdBy: MOCK_USERS[1],
    stakeholders: [MOCK_USERS[0]]
  },
  {
    id: 'r3',
    projectId: '1',
    title: 'Refatoração da API de Usuários',
    complexity: 'high',
    stack: 'backend',
    type: 'Técnico',
    status: 'planning',
    requestDate: '2024-03-10',
    startDate: '2024-03-25',
    estimatedEndDate: '2024-04-10',
    completionPercentage: 10,
    createdBy: MOCK_USERS[2],
    stakeholders: [MOCK_USERS[0], MOCK_USERS[3]],
    problem: 'Queries lentas na tabela de usuários.',
    objective: 'Melhorar performance em 50%.',
    expectedResult: 'Endpoints respondendo em menos de 200ms.',
    acceptanceCriteria: ['Testes de carga aprovados', 'Sem regressão funcional'],
    tasks: []
  },
  {
    id: 'r4',
    projectId: '1',
    title: 'Integração com OAuth',
    complexity: 'high',
    stack: 'both',
    type: 'Segurança',
    status: 'execution',
    requestDate: '2024-03-05',
    startDate: '2024-03-12',
    estimatedEndDate: '2024-03-30',
    completionPercentage: 90,
    createdBy: MOCK_USERS[0],
    stakeholders: [MOCK_USERS[1], MOCK_USERS[2], MOCK_USERS[3]]
  }
];

const MOCK_DOCS: Documentation[] = [
  {
    id: 'd1',
    name: 'Guia de Instalação do Ambiente',
    type: 'Tutorial',
    projectId: undefined,
    createdById: '1',
    updatedById: '2',
    createdAt: '2024-01-10T09:00:00Z',
    updatedAt: '2024-01-15T14:30:00Z',
    markdownContent: `# Guia de Instalação do Ambiente\n\nEste guia descreve como configurar o ambiente de desenvolvimento local para o projeto.\n\n## Pré-requisitos\n\n- Node.js (v18 ou superior)\n- Docker & Docker Compose\n- PostgreSQL Client\n\n## Passos de Instalação\n\n1. **Clone o repositório**\n   \`\`\`bash\n   git clone https://github.com/nexus/platform.git\n   \`\`\`\n\n2. **Instale as dependências**\n   \`\`\`bash\n   npm install\n   \`\`\`\n\n3. **Configure as variáveis de ambiente**\n   Copie o arquivo \`.env.example\` para \`.env\` e preencha os valores necessários.\n\n4. **Inicie os containers**\n   \`\`\`bash\n   docker-compose up -d\n   \`\`\`\n\n## Troubleshooting\n\n| Erro | Solução |\n|---|---|\n| Porta 5432 em uso | Pare o serviço local do Postgres: \`sudo service postgresql stop\` |\n| Erro de memória no Docker | Aumente o limite de memória nas configurações do Docker Desktop para 4GB |`
  },
  {
    id: 'd2',
    name: 'Documentação da API v2',
    type: 'Integration',
    projectId: '1',
    createdById: '2',
    updatedById: '2',
    createdAt: '2024-02-01T10:00:00Z',
    updatedAt: '2024-03-05T11:20:00Z',
    markdownContent: `# API v2 Documentation\n\n## Autenticação\n\nTodas as requisições devem incluir o header \`Authorization: Bearer <token>\`.\n\n## Endpoints Principais\n\n### Usuários\n\n- \`GET /api/v2/users\`: Lista usuários\n- \`POST /api/v2/users\`: Cria usuário\n\n### Projetos\n\n- \`GET /api/v2/projects\`: Lista projetos\n\n## Rate Limiting\n\nO limite é de 100 requisições por minuto por IP.`
  },
  {
    id: 'd3',
    name: 'Release Notes - Março 2024',
    type: 'Update',
    projectId: '3',
    createdById: '3',
    updatedById: '3',
    createdAt: '2024-03-01T08:00:00Z',
    updatedAt: '2024-03-01T08:00:00Z',
    markdownContent: `# Release Notes - Março 2024\n\n## Novas Features\n\n- **Dark Mode**: Agora suportamos tema escuro nativo.\n- **Exportação PDF**: Relatórios agora podem ser exportados.\n\n## Correções de Bugs\n\n- Corrigido erro no login com Safari.\n- Ajuste de layout na tela de tarefas mobile.\n\n## Mudanças de API\n\nO campo \`user_id\` foi depreciado em favor de \`owner_id\` na rota de projetos.`
  },
  {
    id: 'd4',
    name: 'Padrões de Commit',
    type: 'Tutorial',
    projectId: undefined,
    createdById: '1',
    updatedById: '1',
    createdAt: '2023-12-01T15:00:00Z',
    updatedAt: '2024-01-20T09:00:00Z',
    markdownContent: `# Padrões de Commit\n\nUtilizamos a convenção **Conventional Commits**.\n\n## Estrutura\n\n\`<tipo>(<escopo>): <assunto>\`\n\n## Tipos Permitidos\n\n- \`feat\`: Nova funcionalidade\n- \`fix\`: Correção de bug\n- \`docs\`: Alteração em documentação\n- \`style\`: Formatação, ponto e vírgula, etc\n- \`refactor\`: Refatoração de código\n\n## Exemplo\n\n\`feat(auth): adiciona suporte a login com Google\``
  },
  {
    id: 'd5',
    name: 'Integração Stripe - Checkout',
    type: 'Integration',
    projectId: '2',
    createdById: '2',
    updatedById: '4',
    createdAt: '2024-02-20T11:00:00Z',
    updatedAt: '2024-02-25T16:45:00Z',
    markdownContent: `# Integração Stripe\n\nDetalhes sobre a implementação do fluxo de checkout.\n\n## Chaves de API\n\nAs chaves estão no Vault. Não commitar chaves no código.\n\n## Webhooks\n\nEndpoint configurado: \`/api/webhooks/stripe\`\n\nEventos escutados:\n- \`payment_intent.succeeded\`\n- \`payment_intent.failed\``
  }
];

export const projectService = {
  getProjects: async (): Promise<Project[]> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));
    return MOCK_PROJECTS;
  },

  getProjectById: async (id: string): Promise<Project | undefined> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return MOCK_PROJECTS.find(p => p.id === id);
  },

  getRequirements: async (projectId: string): Promise<Requirement[]> => {
    await new Promise(resolve => setTimeout(resolve, 600));
    // For demo purposes, returning all mocks if ID matches '1', or generic list for others
    if (projectId === '1') return MOCK_REQUIREMENTS;
    return MOCK_REQUIREMENTS.map(r => ({ ...r, id: r.id + projectId, projectId }));
  },

  getRequirementById: async (id: string): Promise<Requirement | undefined> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return MOCK_REQUIREMENTS.find(r => r.id === id);
  },

  getUsers: async (): Promise<User[]> => {
    await new Promise(resolve => setTimeout(resolve, 400));
    return MOCK_USERS;
  },

  getDocumentation: async (): Promise<Documentation[]> => {
    await new Promise(resolve => setTimeout(resolve, 700));
    return MOCK_DOCS;
  },

  getDocumentationById: async (id: string): Promise<Documentation | undefined> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return MOCK_DOCS.find(d => d.id === id);
  },

  createRequirement: async (data: any): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log("Requirement Created:", data);
    return;
  },

  updateRequirement: async (data: Partial<Requirement>): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    console.log("Requirement Updated:", data);
    return;
  },

  createDocumentation: async (data: any): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    console.log("Documentation Created (Payload received in Service):", data);
    return;
  }
};