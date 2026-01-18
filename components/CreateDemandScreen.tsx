import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  LogOut,
  Boxes,
  ChevronLeft,
  Save,
  X,
  Layers,
  Code2,
  HelpCircle,
  Plus,
  Trash2,
  Check,
  ChevronDown,
  FileText
} from 'lucide-react';
import { APP_NAME } from '../constants';
import { Button, Input } from './UIComponents';
import { useAuth } from '../context/AuthContext';
import { useProject, useUsers, useCreateRequirement } from '../hooks/useProject';
import { Stack, User } from '../types';
import { Header } from './Header';

interface FormData {
  title: string;
  stack: Stack;
  problem: string;
  objective: string;
  expectedResult: string;
  acceptanceCriteria: string[];
  planningAuthorId: string;
  executorId: string;
  technicalReviewerId: string;
}

// Custom Select Component for Users with Avatar
const UserSelect: React.FC<{
  label: string;
  users: User[] | undefined;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}> = ({ label, users, value, onChange, placeholder = "Selecione..." }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedUser = users?.find(u => u.id === value);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="space-y-1.5" ref={containerRef}>
      <label className="block text-sm font-medium text-slate-300">{label}</label>
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`
            relative w-full rounded-xl border bg-slate-950/50 py-3 pl-3 pr-10 text-left shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 transition-all
            ${isOpen ? 'border-brand-500 ring-1 ring-brand-500' : 'border-slate-700 hover:border-slate-600'}
          `}
        >
          {selectedUser ? (
            <div className="flex items-center">
              <div className="h-6 w-6 flex-shrink-0 rounded-full bg-gradient-to-br from-brand-600 to-purple-800 flex items-center justify-center text-[10px] text-white font-bold border border-slate-600 mr-3">
                {selectedUser.name.substring(0, 2).toUpperCase()}
              </div>
              <span className="block truncate text-slate-200">{selectedUser.name}</span>
            </div>
          ) : (
            <span className="block truncate text-slate-500">{placeholder}</span>
          )}
          <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
            <ChevronDown className="h-5 w-5 text-slate-400" aria-hidden="true" />
          </span>
        </button>

        {isOpen && (
          <div className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-xl bg-slate-900 border border-slate-700 py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
            {users?.map((user) => (
              <div
                key={user.id}
                className={`
                  relative cursor-pointer select-none py-2 pl-3 pr-9 hover:bg-slate-800 transition-colors
                  ${user.id === value ? 'bg-brand-500/10' : ''}
                `}
                onClick={() => {
                  onChange(user.id);
                  setIsOpen(false);
                }}
              >
                <div className="flex items-center">
                  <div className="h-8 w-8 flex-shrink-0 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-xs text-white font-bold mr-3">
                    {user.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="flex flex-col">
                    <span className={`block truncate text-sm font-medium ${user.id === value ? 'text-brand-400' : 'text-slate-200'}`}>
                      {user.name}
                    </span>
                    <span className="block truncate text-xs text-slate-500">
                      {user.email}
                    </span>
                  </div>
                </div>
                {user.id === value && (
                  <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-brand-500">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}
              </div>
            ))}
            {(!users || users.length === 0) && (
              <div className="py-2 pl-3 pr-9 text-slate-500 text-sm">Nenhum usuário encontrado</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const CreateDemandScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: project } = useProject(id || '');
  const { data: users } = useUsers();
  const { mutate: createRequirement, isPending } = useCreateRequirement();

  const [currentStep, setCurrentStep] = useState(1);
  const [newCriteria, setNewCriteria] = useState('');

  const [formData, setFormData] = useState<FormData>({
    title: '',
    stack: 'undefined',
    problem: '',
    objective: '',
    expectedResult: '',
    acceptanceCriteria: [],
    planningAuthorId: '',
    executorId: '',
    technicalReviewerId: ''
  });

  const updateField = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const addCriteria = () => {
    if (newCriteria.trim()) {
      updateField('acceptanceCriteria', [...formData.acceptanceCriteria, newCriteria.trim()]);
      setNewCriteria('');
    }
  };

  const removeCriteria = (index: number) => {
    const updated = formData.acceptanceCriteria.filter((_, i) => i !== index);
    updateField('acceptanceCriteria', updated);
  };

  const handleSave = () => {
    createRequirement({
      ...formData,
      projectId: id
    }, {
      onSuccess: () => {
        navigate(`/project/${id}`);
      }
    });
  };

  const steps = [
    { id: 1, title: 'Informações Gerais' },
    { id: 2, title: 'Contexto da Demanda' },
    { id: 3, title: 'Aceitação' },
    { id: 4, title: 'Responsáveis' },
    { id: 5, title: 'Preview' }
  ];

  const generateMarkdown = () => {
    const author = users?.find(u => u.id === formData.planningAuthorId)?.name || 'N/A';
    const executor = users?.find(u => u.id === formData.executorId)?.name || 'N/A';
    const reviewer = users?.find(u => u.id === formData.technicalReviewerId)?.name || 'N/A';

    return `# ${formData.title || '[Sem Título]'}

**Projeto:** ${project?.title}
**Stack:** ${formData.stack.toUpperCase()}

## Contexto
**Problema**
${formData.problem || 'Não informado.'}

**Objetivo**
${formData.objective || 'Não informado.'}

**Resultado Esperado**
${formData.expectedResult || 'Não informado.'}

## Critérios de Aceitação
${formData.acceptanceCriteria.length > 0 ? formData.acceptanceCriteria.map(c => `- ${c}`).join('\n') : '- Nenhum critério definido.'}

## Responsáveis
- **Planejamento:** ${author}
- **Execução:** ${executor}
- **Revisão Técnica:** ${reviewer}
`;
  };

  if (!project) return <div className="text-center p-10 text-slate-500">Carregando...</div>;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-brand-500/30 font-sans">
      <Header />

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-8 border-b border-slate-800 pb-6">
          <button
            onClick={() => navigate(`/project/${id}`)}
            className="flex items-center text-sm text-slate-500 hover:text-white mb-4 transition-colors"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Voltar para {project.title}
          </button>
          <h1 className="text-3xl font-bold text-white">{project.title}</h1>
          <p className="text-brand-400 font-medium mt-1">Criar uma nova demanda</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">

          {/* Left: Stepper */}
          <div className="w-full lg:w-1/4">
            <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-6 sticky top-24">
              <div className="space-y-6">
                {steps.map((step, index) => {
                  const isActive = step.id === currentStep;
                  const isCompleted = step.id < currentStep;

                  return (
                    <div key={step.id} className="relative flex items-center">
                      {index !== steps.length - 1 && (
                        <div className={`absolute left-4 top-8 w-0.5 h-10 -mb-4 ${isCompleted ? 'bg-brand-500' : 'bg-slate-800'}`}></div>
                      )}
                      <div className={`
                        w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-3 border-2 transition-all
                        ${isActive ? 'border-brand-500 text-white bg-brand-500/20 shadow-[0_0_10px_rgba(142,36,255,0.3)]' :
                          isCompleted ? 'border-brand-500 bg-brand-500 text-white' : 'border-slate-700 text-slate-500 bg-slate-800'}
                      `}>
                        {isCompleted ? <Check className="w-4 h-4" /> : step.id}
                      </div>
                      <span className={`text-sm font-medium ${isActive ? 'text-white' : isCompleted ? 'text-slate-300' : 'text-slate-500'}`}>
                        {step.title}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Form Content */}
          <div className="w-full lg:w-3/4">
            <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-8 min-h-[500px] flex flex-col">

              {/* Step 1: General Info */}
              {currentStep === 1 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <h2 className="text-xl font-bold text-white mb-6">Informações Gerais</h2>

                  <Input
                    label="Título da Demanda"
                    placeholder="Ex: Implementar autenticação via Google"
                    value={formData.title}
                    onChange={(e) => updateField('title', e.target.value)}
                  />

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-slate-300">Stack da Demanda</label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {[
                        { value: 'frontend', label: 'Frontend', icon: <Layers className="w-5 h-5" /> },
                        { value: 'backend', label: 'Backend', icon: <Code2 className="w-5 h-5" /> },
                        { value: 'both', label: 'Fullstack', icon: <Boxes className="w-5 h-5" /> },
                        { value: 'undefined', label: 'Indefinido', icon: <HelpCircle className="w-5 h-5" /> },
                      ].map((option) => (
                        <button
                          key={option.value}
                          onClick={() => updateField('stack', option.value)}
                          className={`
                              flex flex-col items-center justify-center p-4 rounded-xl border transition-all
                              ${formData.stack === option.value
                              ? 'bg-brand-600 text-white border-brand-500 shadow-lg'
                              : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:bg-slate-800 hover:border-slate-600'}
                            `}
                        >
                          <div className="mb-2 opacity-80">{option.icon}</div>
                          <span className="text-sm font-medium">{option.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Context */}
              {currentStep === 2 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <h2 className="text-xl font-bold text-white mb-6">Contexto da Demanda</h2>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-slate-300">Problema</label>
                    <textarea
                      className="block w-full rounded-xl border border-slate-700 bg-slate-950/50 py-3 px-4 text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 focus:outline-none transition-all h-32 resize-none"
                      placeholder="Descreva o problema que precisa ser resolvido..."
                      value={formData.problem}
                      onChange={(e) => updateField('problem', e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-slate-300">Objetivo</label>
                    <textarea
                      className="block w-full rounded-xl border border-slate-700 bg-slate-950/50 py-3 px-4 text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 focus:outline-none transition-all h-24 resize-none"
                      placeholder="Qual o objetivo principal desta implementação?"
                      value={formData.objective}
                      onChange={(e) => updateField('objective', e.target.value)}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-slate-300">Resultado Esperado</label>
                    <textarea
                      className="block w-full rounded-xl border border-slate-700 bg-slate-950/50 py-3 px-4 text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 focus:outline-none transition-all h-24 resize-none"
                      placeholder="O que deve acontecer ao final?"
                      value={formData.expectedResult}
                      onChange={(e) => updateField('expectedResult', e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* Step 3: Acceptance Criteria */}
              {currentStep === 3 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <h2 className="text-xl font-bold text-white mb-6">Critérios de Aceitação</h2>

                  <div className="flex gap-2">
                    <Input
                      label="Novo Critério"
                      placeholder="Digite um critério e pressione adicionar"
                      value={newCriteria}
                      onChange={(e) => setNewCriteria(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && addCriteria()}
                      className="flex-grow"
                    />
                    <div className="mt-6">
                      <Button onClick={addCriteria} type="button">
                        <Plus className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>

                  <div className="space-y-2 mt-4">
                    {formData.acceptanceCriteria.length === 0 ? (
                      <div className="text-center p-8 border border-dashed border-slate-800 rounded-xl text-slate-500">
                        Nenhum critério adicionado ainda.
                      </div>
                    ) : (
                      formData.acceptanceCriteria.map((criteria, index) => (
                        <div key={index} className="flex items-center justify-between p-4 bg-slate-800/30 border border-slate-700 rounded-xl group hover:border-slate-600 transition-colors">
                          <div className="flex items-center">
                            <div className="w-6 h-6 rounded-full bg-brand-500/10 text-brand-400 flex items-center justify-center text-xs font-bold mr-3 border border-brand-500/20">
                              {index + 1}
                            </div>
                            <span className="text-slate-200">{criteria}</span>
                          </div>
                          <button
                            onClick={() => removeCriteria(index)}
                            className="text-slate-500 hover:text-red-400 p-2 rounded-lg hover:bg-slate-800 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Step 4: Responsibles */}
              {currentStep === 4 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <h2 className="text-xl font-bold text-white mb-6">Responsáveis</h2>

                  <div className="grid gap-6">
                    <UserSelect
                      label="Autor do Planejamento"
                      users={users}
                      value={formData.planningAuthorId}
                      onChange={(val) => updateField('planningAuthorId', val)}
                      placeholder="Selecione o autor..."
                    />

                    <UserSelect
                      label="Executor Principal"
                      users={users}
                      value={formData.executorId}
                      onChange={(val) => updateField('executorId', val)}
                      placeholder="Selecione o executor (opcional)..."
                    />

                    <UserSelect
                      label="Revisor Técnico"
                      users={users}
                      value={formData.technicalReviewerId}
                      onChange={(val) => updateField('technicalReviewerId', val)}
                      placeholder="Selecione o revisor (opcional)..."
                    />
                  </div>
                </div>
              )}

              {/* Step 5: Preview */}
              {currentStep === 5 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300 h-full flex flex-col">
                  <div className="flex items-center space-x-2 mb-4">
                    <FileText className="w-6 h-6 text-brand-400" />
                    <h2 className="text-xl font-bold text-white">Preview da Demanda</h2>
                  </div>

                  <div className="flex-grow bg-slate-950 rounded-xl border border-slate-700 p-6 overflow-y-auto font-mono text-sm text-slate-300 shadow-inner">
                    <pre className="whitespace-pre-wrap">{generateMarkdown()}</pre>
                  </div>
                </div>
              )}

              {/* Footer / Actions */}
              <div className="mt-auto pt-8 flex items-center justify-between border-t border-slate-800">
                <Button
                  variant="ghost"
                  onClick={() => navigate(`/project/${id}`)}
                  className="text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                >
                  <X className="w-4 h-4 mr-2" /> Descartar
                </Button>

                <div className="flex gap-3">
                  {currentStep > 1 && (
                    <Button variant="secondary" onClick={() => setCurrentStep(prev => prev - 1)}>
                      Voltar
                    </Button>
                  )}

                  {currentStep < 5 ? (
                    <Button onClick={() => setCurrentStep(prev => prev + 1)}>
                      {currentStep === 4 ? 'Visualizar Preview' : 'Próximo'}
                    </Button>
                  ) : (
                    <Button onClick={handleSave} isLoading={isPending}>
                      <Save className="w-4 h-4 mr-2" /> Confirmar e Salvar
                    </Button>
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