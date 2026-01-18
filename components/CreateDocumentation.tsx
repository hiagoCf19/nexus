import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Save, ChevronRight, Check, Info,
  Server, Code, Database, Shield, Activity,
  ListChecks, Plus, Trash2, Globe, AlertTriangle,
  BookOpen, GitBranch, Terminal, Layers, FileDiff,
  Zap, Network, FileText, X, Boxes, Link as LinkIcon,
  FileEdit
} from 'lucide-react';
import { useProject, useProjectRequirements, useCreateDocumentation } from '../hooks/useProject';
import { useAuth } from '../context/AuthContext';
import { Header } from './Header';

type DocType = 'onboarding' | 'release' | 'architecture' | 'handover' | 'free';

const DOC_TYPES: Record<DocType, { label: string; icon: React.ReactNode; description: string }> = {
  onboarding: {
    label: 'Tutorial / Onboarding',
    icon: <Terminal size={20} />,
    description: 'Base da documentação. Use sempre que um desenvolvedor novo precisar atuar no projeto.'
  },
  release: {
    label: 'Atualização (Release)',
    icon: <FileDiff size={20} />,
    description: 'Documente atualizações, correções e novas features de uma versão.'
  },
  architecture: {
    label: 'Arquitetura',
    icon: <Layers size={20} />,
    description: 'Visão macro do sistema, componentes, fluxos e decisões técnicas.'
  },
  handover: {
    label: 'Transferência (Handover)',
    icon: <BookOpen size={20} />,
    description: 'Rotinas de suporte, infraestrutura e riscos para transferência de conhecimento.'
  },
  free: {
    label: 'Livre',
    icon: <FileEdit size={20} />,
    description: 'Crie documentação com estrutura flexível para qualquer finalidade.'
  }
};

export const CreateDocumentation: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: projects } = useProject();
  const { mutate: createDoc, isPending } = useCreateDocumentation();

  // Form State
  const [formData, setFormData] = useState({
    // Common / Context
    docType: 'onboarding' as DocType,
    projectId: '',
    projectName: '',
    description: '',
    owner: '',

    // Onboarding Fields
    projectContext: '',
    usageExample: '',
    repoUrl: '',
    mainBranch: 'main',
    devBranch: 'develop',
    branchConvention: '',
    prConvention: '',
    localPrereqs: [] as string[],
    localPorts: '3000',
    techStack: [] as string[],
    dbConfig: '',
    commonErrors: [] as { error: string; fix: string }[],

    // Integration Fields (Kept in state if needed for reuse but type removed from UI)
    swaggerLink: '',
    envUrls: { local: '', dev: '', staging: '', prod: '' },
    authMechanism: 'Bearer Token (JWT)',
    authDetails: '',

    // Release/Update Fields
    updateReason: 'Feature' as 'Feature' | 'Bugfix' | 'Security' | 'Performance' | 'Deprecation',
    prevDocLink: '',
    relatedRequestId: '',
    addedFeatures: [] as string[],
    removedFeatures: [] as string[],
    impactAnalysis: '',
    migrationSteps: '',

    // Architecture Fields
    mainComponents: '',
    dependencies: [] as string[],
    diagramLinks: [] as string[],
    decisions: '',

    // Handover Fields
    infrastructureComponents: '', // Reuse dependencies for deps
    accessInfo: '',
    maintenanceRoutines: '',

    // Free Type
    freeContent: '',

    // Checklist
    checklist: {
      repoAccess: false,
      prodAccess: false,
      secretsReview: false,
      docsReview: false
    }
  });

  // Fetch requirements if project is selected (for Update type)
  const { data: requirements } = useProjectRequirements(formData.projectId);

  const [currentStep, setCurrentStep] = useState(1);
  const [dynamicInput, setDynamicInput] = useState('');
  const [errorInput, setErrorInput] = useState({ error: '', fix: '' });

  // Determine Steps based on DocType
  const steps = useMemo(() => {
    const commonStart = { id: 1, label: 'Tipo & Contexto', icon: <Info size={18} /> };
    const commonEnd = { id: 99, label: 'Validação', icon: <ListChecks size={18} /> };

    switch (formData.docType) {
      case 'onboarding':
        return [
          commonStart,
          { id: 2, label: 'Visão do Projeto', icon: <FileText size={18} /> },
          { id: 3, label: 'Git & Versionamento', icon: <GitBranch size={18} /> },
          { id: 4, label: 'Ambiente', icon: <Terminal size={18} /> },
          { id: 5, label: 'Stack & Dados', icon: <Database size={18} /> },
          { id: 6, label: 'Troubleshooting', icon: <AlertTriangle size={18} /> },
          { id: 7, label: 'Validação', icon: commonEnd.icon }
        ];
      case 'release': // Update
        return [
          commonStart,
          { id: 2, label: 'Motivo & Referência', icon: <Info size={18} /> },
          { id: 3, label: 'Mudanças & Impacto', icon: <FileDiff size={18} /> },
          { id: 4, label: 'Guia de Update', icon: <Code size={18} /> },
          { id: 5, label: 'Validação', icon: commonEnd.icon }
        ];
      case 'architecture':
        return [
          commonStart,
          { id: 2, label: 'Componentes', icon: <Layers size={18} /> },
          { id: 3, label: 'Fluxos & Decisões', icon: <Network size={18} /> },
          { id: 4, label: 'Validação', icon: commonEnd.icon }
        ];
      case 'handover': // Knowledge Transfer
        return [
          commonStart,
          { id: 2, label: 'Infraestrutura', icon: <Server size={18} /> },
          { id: 3, label: 'Erros Comuns', icon: <AlertTriangle size={18} /> },
          { id: 4, label: 'Operacional', icon: <Activity size={18} /> },
          { id: 5, label: 'Validação', icon: commonEnd.icon }
        ];
      case 'free':
        return [
          commonStart,
          { id: 2, label: 'Conteúdo Livre', icon: <FileEdit size={18} /> },
          { id: 3, label: 'Validação', icon: commonEnd.icon }
        ];
      default:
        return [commonStart, commonEnd];
    }
  }, [formData.docType]);

  const handleNext = () => {
    if (currentStep < steps.length) setCurrentStep(c => c + 1);
  };

  const handlePrev = () => {
    if (currentStep > 1) setCurrentStep(c => c - 1);
  };

  const handleProjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const proj = projects?.find(p => p.id === e.target.value);
    setFormData(prev => ({
      ...prev,
      projectId: proj?.id || '',
      projectName: proj?.title || '',
      description: proj?.description || ''
    }));
  };

  const addToList = (field: 'addedFeatures' | 'removedFeatures' | 'dependencies' | 'localPrereqs' | 'techStack' | 'diagramLinks') => {
    if (dynamicInput.trim()) {
      setFormData(prev => ({ ...prev, [field]: [...prev[field], dynamicInput] }));
      setDynamicInput('');
    }
  };

  const removeFromList = (field: 'addedFeatures' | 'removedFeatures' | 'dependencies' | 'localPrereqs' | 'techStack' | 'diagramLinks', idx: number) => {
    setFormData(prev => ({ ...prev, [field]: prev[field].filter((_, i) => i !== idx) }));
  };

  const addError = () => {
    if (errorInput.error && errorInput.fix) {
      setFormData(prev => ({ ...prev, commonErrors: [...prev.commonErrors, errorInput] }));
      setErrorInput({ error: '', fix: '' });
    }
  };

  const generateMarkdown = () => {
    let content = `# ${formData.projectName || 'Projeto'} - Documentação (${formData.docType.toUpperCase()})\n\n`;
    content += `**Responsável:** ${formData.owner || user?.name || 'Não informado'}\n`;
    content += `**Data:** ${new Date().toLocaleDateString()}\n\n`;

    if (formData.docType === 'free') {
      content += `${formData.freeContent}\n`;
      return content;
    }

    if (formData.docType === 'onboarding') {
      content += `## Visão do Projeto\n${formData.projectContext || formData.description}\n\n`;
      content += `## Git & Versionamento\n`;
      content += `- **Repositório:** ${formData.repoUrl || 'N/A'}\n`;
      content += `- **Main:** \`${formData.mainBranch}\` | **Dev:** \`${formData.devBranch}\`\n\n`;
      content += `## Ambiente Local\n**Pré-requisitos:**\n${formData.localPrereqs.map(p => `* ${p}`).join('\n')}\n\n`;
      content += `## Stack\n${formData.techStack.map(t => `* ${t}`).join('\n')}\n\n`;
      content += `## Troubleshooting\n| Erro | Solução |\n|---|---|\n`;
      formData.commonErrors.forEach(err => content += `| ${err.error} | ${err.fix} |\n`);
    }

    if (formData.docType === 'release') {
      content += `## Motivo: ${formData.updateReason}\n`;
      content += `**Link Doc Anterior:** ${formData.prevDocLink}\n`;
      content += `**Demanda Relacionada:** ${requirements?.find(r => r.id === formData.relatedRequestId)?.title || 'N/A'}\n\n`;
      content += `## Alterações\n`;
      content += `### Adicionado\n${formData.addedFeatures.map(f => `* ${f}`).join('\n')}\n`;
      content += `### Removido\n${formData.removedFeatures.map(f => `* ${f}`).join('\n')}\n\n`;
      content += `### Impacto\n${formData.impactAnalysis}\n\n`;
      content += `## Guia de Atualização\n\`\`\`bash\n${formData.migrationSteps}\n\`\`\`\n`;
    }

    if (formData.docType === 'architecture') {
      content += `## Componentes Principais\n${formData.mainComponents}\n\n`;
      content += `### Dependências\n${formData.dependencies.map(d => `* ${d}`).join('\n')}\n\n`;
      content += `## Fluxos e Diagramas\n${formData.diagramLinks.map(l => `* ${l}`).join('\n')}\n\n`;
      content += `## Decisões Técnicas\n${formData.decisions}\n`;
    }

    if (formData.docType === 'handover') {
      content += `## Infraestrutura\n${formData.infrastructureComponents}\n\n`;
      content += `### Dependências\n${formData.dependencies.map(d => `* ${d}`).join('\n')}\n\n`;
      content += `## Erros Comuns\n| Erro | Solução |\n|---|---|\n`;
      formData.commonErrors.forEach(err => content += `| ${err.error} | ${err.fix} |\n`);
      content += `\n## Operacional\n`;
      content += `### Acessos e Chaves\n${formData.accessInfo}\n\n`;
      content += `### Manutenção e Rotinas\n${formData.maintenanceRoutines}\n`;
    }

    return content;
  };

  const handleSave = () => {
    const finalMarkdown = generateMarkdown();
    const payload = {
      ...formData,
      markdownContent: finalMarkdown,
      createdAt: new Date().toISOString(),
      createdBy: user?.id
    };

    createDoc(payload, {
      onSuccess: () => {
        navigate('/documentation');
      }
    });
  };

  // --- RENDER HELPERS ---

  const renderDynamicList = (
    label: string,
    field: 'addedFeatures' | 'removedFeatures' | 'dependencies' | 'localPrereqs' | 'techStack' | 'diagramLinks',
    placeholder: string
  ) => (
    <div className="space-y-3">
      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</label>
      <div className="flex gap-2">
        <input
          type="text"
          value={dynamicInput}
          onChange={e => setDynamicInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addToList(field)}
          className="flex-grow px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none focus:border-brand-500 text-slate-200"
          placeholder={placeholder}
        />
        <button
          onClick={() => addToList(field)}
          className="px-4 bg-slate-800 border border-slate-700 hover:bg-slate-700 text-white rounded-xl transition-colors"
        >
          <Plus size={20} />
        </button>
      </div>
      <div className="flex flex-col gap-2 mt-2">
        {formData[field].map((item, idx) => (
          <div key={idx} className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-sm text-slate-300">
            <span className="truncate">{item}</span>
            <button onClick={() => removeFromList(field, idx)} className="text-slate-500 hover:text-red-400"><Trash2 size={14} /></button>
          </div>
        ))}
      </div>
    </div>
  );

  // --- RENDER STEPS: UPDATE (RELEASE) ---

  const renderUpdateReason = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Motivo da Atualização</label>
        <select
          value={formData.updateReason}
          onChange={e => setFormData({ ...formData, updateReason: e.target.value as any })}
          className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none focus:border-brand-500 text-slate-200"
        >
          <option value="Feature">Feature (Nova funcionalidade)</option>
          <option value="Bugfix">Bugfix (Correção de erro)</option>
          <option value="Security">Security (Segurança)</option>
          <option value="Performance">Performance</option>
          <option value="Deprecation">Deprecation (Descontinuação)</option>
        </select>
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Link da Documentação Anterior</label>
        <input
          type="text"
          value={formData.prevDocLink}
          onChange={e => setFormData({ ...formData, prevDocLink: e.target.value })}
          placeholder="https://docs.nexus.pm/v1/..."
          className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none focus:border-brand-500 text-slate-200"
        />
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Demanda Relacionada</label>
        <select
          value={formData.relatedRequestId}
          onChange={e => setFormData({ ...formData, relatedRequestId: e.target.value })}
          className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none focus:border-brand-500 text-slate-200"
          disabled={!formData.projectId}
        >
          <option value="">Selecione uma demanda (opcional)</option>
          {requirements?.map(req => (
            <option key={req.id} value={req.id}>{req.title}</option>
          ))}
        </select>
        {!formData.projectId && <p className="text-xs text-orange-400">Selecione um projeto no passo 1 para ver as demandas.</p>}
      </div>
    </div>
  );

  const renderUpdateChanges = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-300">
      {renderDynamicList("Features Adicionadas", "addedFeatures", "Ex: Endpoint de login social")}
      {renderDynamicList("Features Removidas / Deprecated", "removedFeatures", "Ex: Parâmetro 'user_old_id'")}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Análise de Impacto</label>
        <textarea
          value={formData.impactAnalysis}
          onChange={e => setFormData({ ...formData, impactAnalysis: e.target.value })}
          className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none min-h-[100px] focus:border-brand-500 text-slate-200"
          placeholder="Descreva o impacto esperado desta atualização nos usuários ou sistemas dependentes..."
        />
      </div>
    </div>
  );

  const renderUpdateGuide = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Passo a Passo da Atualização</label>
        <textarea
          value={formData.migrationSteps}
          onChange={e => setFormData({ ...formData, migrationSteps: e.target.value })}
          className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none min-h-[300px] font-mono focus:border-brand-500 text-slate-200"
          placeholder={`1. Run npm install\n2. Update .env variables:\n   - NEW_API_KEY=...\n3. Run migrations...`}
        />
      </div>
    </div>
  );

  // --- RENDER STEPS: ARCHITECTURE ---

  const renderArchitectureComponents = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-300">
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Componentes Principais</label>
        <textarea
          value={formData.mainComponents}
          onChange={e => setFormData({ ...formData, mainComponents: e.target.value })}
          className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none min-h-[150px] focus:border-brand-500 text-slate-200"
          placeholder="Descreva os principais serviços, microserviços ou módulos..."
        />
      </div>
      {renderDynamicList("Dependências Externas", "dependencies", "Ex: Redis, RabbitMQ, S3...")}
    </div>
  );

  const renderArchitectureFlows = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-300">
      {renderDynamicList("Links de Diagramas (Miro, Figma, Mermaid)", "diagramLinks", "Cole o link do diagrama aqui...")}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Decisões Técnicas Relevantes (ADR)</label>
        <textarea
          value={formData.decisions}
          onChange={e => setFormData({ ...formData, decisions: e.target.value })}
          className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none min-h-[200px] focus:border-brand-500 text-slate-200"
          placeholder="Registre por que certas tecnologias ou padrões foram escolhidos..."
        />
      </div>
    </div>
  );

  // --- RENDER STEPS: HANDOVER ---

  const renderHandoverInfrastructure = () => (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-8 duration-300">
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Infraestrutura e Componentes</label>
        <textarea
          value={formData.infrastructureComponents}
          onChange={e => setFormData({ ...formData, infrastructureComponents: e.target.value })}
          className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none min-h-[150px] focus:border-brand-500 text-slate-200"
          placeholder="Detalhes sobre servidores, clusters, bancos de dados..."
        />
      </div>
      {renderDynamicList("Dependências Críticas", "dependencies", "Ex: API de Pagamento, Auth0...")}
    </div>
  );

  const renderHandoverOperational = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Acessos e Credenciais (Localização)</label>
        <textarea
          value={formData.accessInfo}
          onChange={e => setFormData({ ...formData, accessInfo: e.target.value })}
          className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none min-h-[100px] focus:border-brand-500 text-slate-200"
          placeholder="Onde encontrar chaves SSH, acesso ao banco, painéis administrativos? (NÃO COLOQUE SENHAS AQUI)"
        />
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Rotinas de Manutenção</label>
        <textarea
          value={formData.maintenanceRoutines}
          onChange={e => setFormData({ ...formData, maintenanceRoutines: e.target.value })}
          className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none min-h-[100px] focus:border-brand-500 text-slate-200"
          placeholder="Backups, limpeza de logs, reindexação..."
        />
      </div>
    </div>
  );

  // --- RENDER STEPS: FREE ---

  const renderFreeContent = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-300 h-full flex flex-col">
      <div className="space-y-1.5 flex-grow flex flex-col">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Conteúdo da Documentação (Markdown)</label>
        <textarea
          value={formData.freeContent}
          onChange={e => setFormData({ ...formData, freeContent: e.target.value })}
          className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none flex-grow min-h-[300px] focus:border-brand-500 text-slate-200 font-mono"
          placeholder="# Título Principal\n\nEscreva sua documentação aqui..."
        />
      </div>
    </div>
  );

  // --- SHARED STEPS ---

  const renderStep1 = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1.5 md:col-span-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Projeto Associado</label>
          <select
            value={formData.projectId}
            onChange={handleProjectChange}
            className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm focus:ring-1 focus:ring-brand-500 focus:border-brand-500 outline-none text-slate-200"
          >
            <option value="">Selecione um projeto...</option>
            {projects?.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
        </div>

        <div className="md:col-span-2 space-y-3">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Tipo de Documentação</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {(Object.keys(DOC_TYPES) as DocType[]).map((type) => (
              <div
                key={type}
                onClick={() => { setFormData(prev => ({ ...prev, docType: type })); }}
                className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col gap-2 ${formData.docType === type
                    ? 'bg-brand-500/10 border-brand-500 ring-1 ring-brand-500'
                    : 'bg-slate-900 border-slate-800 hover:border-brand-500/50 hover:bg-slate-800'
                  }`}
              >
                <div className={`${formData.docType === type ? 'text-brand-400' : 'text-slate-500'}`}>
                  {DOC_TYPES[type].icon}
                </div>
                <span className={`text-xs font-bold leading-tight ${formData.docType === type ? 'text-brand-100' : 'text-slate-400'}`}>
                  {DOC_TYPES[type].label}
                </span>
              </div>
            ))}
          </div>

          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex gap-3 mt-2">
            <Info className="text-brand-400 shrink-0 mt-0.5" size={18} />
            <p className="text-xs text-slate-400 leading-relaxed">
              {DOC_TYPES[formData.docType].description}
            </p>
          </div>
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Responsável / Time</label>
          <input
            type="text"
            value={formData.owner}
            onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
            placeholder="Ex: Squad Checkout"
            className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none focus:border-brand-500 text-slate-200"
          />
        </div>
      </div>
    </div>
  );

  const renderProjectOverview = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">O que é o projeto?</label>
        <textarea
          value={formData.projectContext}
          onChange={e => setFormData({ ...formData, projectContext: e.target.value })}
          className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none min-h-[200px] focus:border-brand-500 text-slate-200"
          placeholder="Descreva detalhadamente o propósito e o funcionamento do projeto..."
        />
      </div>
    </div>
  );

  const renderGitFlow = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1.5 md:col-span-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Link do Repositório</label>
          <div className="relative">
            <Code size={16} className="absolute left-3 top-3.5 text-slate-500" />
            <input type="text" value={formData.repoUrl} onChange={e => setFormData({ ...formData, repoUrl: e.target.value })} className="w-full pl-9 px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none focus:border-brand-500 text-slate-200" placeholder="https://github.com/org/repo" />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Branch Principal</label>
          <input type="text" value={formData.mainBranch} onChange={e => setFormData({ ...formData, mainBranch: e.target.value })} className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none focus:border-brand-500 text-slate-200" />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Branch de Desenvolvimento</label>
          <input type="text" value={formData.devBranch} onChange={e => setFormData({ ...formData, devBranch: e.target.value })} className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none focus:border-brand-500 text-slate-200" />
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Convenção de Nomes de Branch</label>
          <input type="text" value={formData.branchConvention} onChange={e => setFormData({ ...formData, branchConvention: e.target.value })} className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none focus:border-brand-500 text-slate-200" placeholder="Ex: feat/, fix/, chore/" />
        </div>

        <div className="space-y-1.5 md:col-span-2">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Padrão de Pull Request (Template)</label>
          <textarea value={formData.prConvention} onChange={e => setFormData({ ...formData, prConvention: e.target.value })} className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none focus:border-brand-500 text-slate-200 min-h-[100px]" placeholder="Cole o template de PR aqui..." />
        </div>
      </div>
    </div>
  );

  const renderEnvironment = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
      {renderDynamicList("Pré-requisitos Locais", "localPrereqs", "Ex: Node.js v18+, Docker...")}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Porta Local</label>
          <input type="text" value={formData.localPorts} onChange={e => setFormData({ ...formData, localPorts: e.target.value })} className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none focus:border-brand-500 text-slate-200" placeholder="Ex: 3000, 8080" />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Link Swagger/Postman</label>
          <input type="text" value={formData.swaggerLink} onChange={e => setFormData({ ...formData, swaggerLink: e.target.value })} className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none focus:border-brand-500 text-slate-200" placeholder="https://api.dev/docs" />
        </div>
      </div>
    </div>
  );

  const renderStackData = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
      {renderDynamicList("Tech Stack (Frameworks/Libs)", "techStack", "Ex: React, NestJS, Tailwind...")}

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Configuração de Banco de Dados</label>
        <textarea
          value={formData.dbConfig}
          onChange={e => setFormData({ ...formData, dbConfig: e.target.value })}
          className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none focus:border-brand-500 text-slate-200 min-h-[150px] font-mono"
          placeholder="DATABASE_URL=postgres://user:pass@localhost:5432/db"
        />
      </div>
    </div>
  );

  const renderTroubleshooting = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
      <div className="space-y-3">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Common Errors & FAQ</label>
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
          <input
            type="text"
            value={errorInput.error}
            onChange={e => setErrorInput({ ...errorInput, error: e.target.value })}
            placeholder="Error (ex: ECONNREFUSED when running docker)"
            className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none focus:border-brand-500 text-slate-200"
          />
          <textarea
            value={errorInput.fix}
            onChange={e => setErrorInput({ ...errorInput, fix: e.target.value })}
            placeholder="How to resolve..."
            className="w-full px-4 py-3 border border-slate-700 bg-slate-950 rounded-xl text-sm outline-none resize-none focus:border-brand-500 text-slate-200 min-h-[80px]"
          />
          <button
            onClick={addError}
            className="w-full py-3 bg-brand-600 text-white text-xs font-bold rounded-xl hover:bg-brand-500 transition-colors uppercase tracking-wider"
          >
            Add FAQ
          </button>
        </div>
        <div className="space-y-2">
          {formData.commonErrors.map((err, idx) => (
            <div key={idx} className="p-3 bg-slate-800/50 border border-slate-700 rounded-xl text-sm shadow-sm flex justify-between items-start">
              <div>
                <strong className="text-red-400 block mb-1">{err.error}</strong>
                <span className="text-slate-300">{err.fix}</span>
              </div>
              <button
                onClick={() => setFormData(prev => ({ ...prev, commonErrors: prev.commonErrors.filter((_, i) => i !== idx) }))}
                className="text-slate-500 hover:text-red-400 transition-colors p-1"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderChecklist = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
      <div className="bg-green-500/10 border border-green-500/20 p-4 rounded-xl flex gap-3">
        <ListChecks className="text-green-400 shrink-0 mt-0.5" size={20} />
        <div>
          <h4 className="text-sm font-bold text-green-400">Validação de Entrega</h4>
          <p className="text-xs text-green-300/80 mt-1">
            Antes de publicar, confirme que as condições de acesso estão garantidas.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {[
          { id: 'repoAccess', label: 'Repositório compartilhado e permissões configuradas.' },
          { id: 'prodAccess', label: 'Credenciais de produção rotacionadas e seguras.' },
          { id: 'secretsReview', label: 'Ausência de segredos hardcoded no código.' },
          { id: 'docsReview', label: 'Documentação revisada por pares.' }
        ].map((item) => (
          <label key={item.id} className="flex items-start gap-3 p-4 border border-slate-700 bg-slate-900/50 rounded-xl hover:bg-slate-800 cursor-pointer transition-colors">
            <div className="relative flex items-center">
              <input
                type="checkbox"
                checked={formData.checklist[item.id as keyof typeof formData.checklist]}
                onChange={(e) => setFormData({
                  ...formData,
                  checklist: { ...formData.checklist, [item.id]: e.target.checked }
                })}
                className="w-5 h-5 text-brand-600 border-slate-600 rounded focus:ring-brand-500 bg-slate-950"
              />
            </div>
            <span className="text-sm text-slate-300 font-medium leading-tight pt-0.5">
              {item.label}
            </span>
          </label>
        ))}
      </div>

      <div className="mt-6">
        <h4 className="text-sm font-bold text-slate-200 mb-2">Preview do Documento</h4>
        <div className="bg-slate-950 text-slate-400 p-6 rounded-xl text-xs font-mono max-h-[300px] overflow-y-auto leading-relaxed border border-slate-800 shadow-inner">
          <pre className="whitespace-pre-wrap">{generateMarkdown()}</pre>
        </div>
      </div>
    </div>
  );

  const renderStepContent = () => {
    if (currentStep === 1) return renderStep1();

    // ONBOARDING
    if (formData.docType === 'onboarding') {
      switch (currentStep) {
        case 2: return renderProjectOverview();
        case 3: return renderGitFlow();
        case 4: return renderEnvironment();
        case 5: return renderStackData();
        case 6: return renderTroubleshooting();
        case 7: return renderChecklist();
      }
    }

    // RELEASE (UPDATE)
    if (formData.docType === 'release') {
      switch (currentStep) {
        case 2: return renderUpdateReason();
        case 3: return renderUpdateChanges();
        case 4: return renderUpdateGuide();
        case 5: return renderChecklist();
      }
    }

    // ARCHITECTURE
    if (formData.docType === 'architecture') {
      switch (currentStep) {
        case 2: return renderArchitectureComponents();
        case 3: return renderArchitectureFlows();
        case 4: return renderChecklist();
      }
    }

    // HANDOVER (KNOWLEDGE TRANSFER)
    if (formData.docType === 'handover') {
      switch (currentStep) {
        case 2: return renderHandoverInfrastructure();
        case 3: return renderTroubleshooting();
        case 4: return renderHandoverOperational();
        case 5: return renderChecklist();
      }
    }

    // FREE
    if (formData.docType === 'free') {
      switch (currentStep) {
        case 2: return renderFreeContent();
        case 3: return renderChecklist();
      }
    }

    // Default fallback (Integration)
    return (
      <div className="space-y-6 animate-in fade-in slide-in-from-right-8 duration-300">
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-xl text-center">
          <Info className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-white font-medium mb-2">Configuração da Etapa {currentStep}</h3>
          <p className="text-slate-500 text-sm">Esta etapa pode ser customizada conforme a necessidade do tipo {formData.docType}.</p>
        </div>
        {currentStep === steps.length && renderChecklist()}
      </div>
    );
  };

  const currentStepInfo = steps.find(s => s.id === currentStep) || steps[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-brand-500/30 font-sans">
      <Header />

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col h-full space-y-8 animate-in fade-in slide-in-from-right-4 duration-500 pb-12">
          {/* Header */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/documentation')}
              className="p-2 bg-slate-900 border border-slate-700 rounded-lg text-slate-400 hover:text-brand-400 hover:border-brand-500/50 transition-all shadow-sm"
            >
              <ArrowLeft size={20} />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-white">Assistente de Documentação</h1>
              <p className="text-slate-500 text-sm mt-1">Crie documentação técnica padronizada para diferentes cenários.</p>
            </div>
          </div>

          {/* Wizard Container */}
          <div className="flex flex-col lg:flex-row gap-8 items-start">

            {/* Left: Stepper */}
            <div className="w-full lg:w-64 bg-slate-900/50 border border-slate-800 rounded-xl p-4 shadow-sm space-y-1 sticky top-24">
              {steps.map((step) => {
                const isActive = currentStep === step.id;
                const isCompleted = currentStep > step.id;
                return (
                  <div
                    key={step.id}
                    className={`flex items-center gap-3 p-3 rounded-lg transition-all ${isActive
                        ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20 shadow-sm'
                        : isCompleted
                          ? 'text-green-400'
                          : 'text-slate-500'
                      }`}
                  >
                    <div className={`
                        w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border
                        ${isActive ? 'bg-brand-600 text-white border-brand-600' :
                        isCompleted ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                          'bg-slate-800 border-slate-700 text-slate-500'}
                        `}>
                      {isCompleted ? <Check size={14} /> : step.id}
                    </div>
                    <div className="flex-1">
                      <p className={`text-xs font-bold uppercase tracking-wider ${isActive ? 'text-brand-400' : 'text-slate-500'}`}>
                        Passo {step.id}
                      </p>
                      <p className={`text-sm font-medium ${isActive ? 'text-brand-200' : 'text-slate-400'}`}>
                        {step.label}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right: Form Content */}
            <div className="flex-1 w-full max-w-3xl">
              <div className="bg-slate-900/50 border border-slate-800 rounded-xl shadow-sm p-6 min-h-[500px] flex flex-col">
                <h2 className="text-lg font-bold text-white border-b border-slate-800 pb-4 mb-6 flex items-center gap-2">
                  {currentStepInfo.icon}
                  {currentStepInfo.label}
                </h2>

                <div className="flex-1">
                  {renderStepContent()}
                </div>

                <div className="pt-8 mt-6 border-t border-slate-800 flex justify-between items-center">
                  <button
                    onClick={handlePrev}
                    disabled={currentStep === 1}
                    className="px-6 py-2.5 text-slate-400 font-bold text-sm hover:bg-slate-800 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Voltar
                  </button>

                  {currentStep < steps.length ? (
                    <button
                      onClick={handleNext}
                      className="flex items-center gap-2 px-6 py-2.5 bg-brand-600 text-white rounded-xl font-bold text-sm hover:bg-brand-500 transition-all shadow-[0_0_20px_rgba(124,10,245,0.3)]"
                    >
                      Próximo Passo <ChevronRight size={16} />
                    </button>
                  ) : (
                    <button
                      onClick={handleSave}
                      className="flex items-center gap-2 px-6 py-2.5 bg-green-600 text-white rounded-xl font-bold text-sm hover:bg-green-500 transition-all shadow-[0_0_20px_rgba(34,197,94,0.3)]"
                      disabled={isPending}
                    >
                      {isPending ? 'Salvando...' : <><Save size={16} /> Publicar Documentação</>}
                    </button>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};