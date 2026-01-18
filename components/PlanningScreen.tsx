import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  LogOut,
  Boxes,
  ChevronLeft,
  Save,
  Check,
  Calendar,
  Clock,
  User as UserIcon,
  Plus,
  Trash2,
  FileText,
  ListTodo,
  ChevronDown,
  Info,
  X
} from 'lucide-react';
import { APP_NAME } from '../constants';
import { Button, Input } from './UIComponents';
import { useAuth } from '../context/AuthContext';
import { useProject, useRequirement, useUpdateRequirement, useUsers } from '../hooks/useProject';
import { Task, User } from '../types';
import { Header } from './Header';

// Reusing UserSelect (Ideally this would be in a shared component file)
const UserSelect: React.FC<{
  label?: string;
  users: User[] | undefined;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}> = ({ label, users, value, onChange, placeholder = "Selecione...", className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedUser = users?.find(u => u.id === value);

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
    <div className={`space-y-1.5 ${className}`} ref={containerRef}>
      {label && <label className="block text-sm font-medium text-slate-300">{label}</label>}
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
                  <span className={`block truncate text-sm font-medium ${user.id === value ? 'text-brand-400' : 'text-slate-200'}`}>
                    {user.name}
                  </span>
                </div>
                {user.id === value && (
                  <span className="absolute inset-y-0 right-0 flex items-center pr-4 text-brand-500">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const PlanningScreen: React.FC = () => {
  const { projectId, requirementId } = useParams<{ projectId: string; requirementId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: project } = useProject(projectId || '');
  const { data: requirement, isLoading } = useRequirement(requirementId || '');
  const { data: users } = useUsers();
  const { mutate: updateRequirement, isPending } = useUpdateRequirement();

  const [currentStep, setCurrentStep] = useState(1);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [dates, setDates] = useState({ startDate: '', estimatedEndDate: '' });

  // Initialize state when requirement loads
  useEffect(() => {
    if (requirement) {
      setTasks(requirement.tasks || []);
      setDates({
        startDate: requirement.startDate || '',
        estimatedEndDate: requirement.estimatedEndDate || ''
      });
    }
  }, [requirement]);

  const handleAddTask = () => {
    const newTask: Task = {
      id: `new-${Date.now()}`,
      title: '',
      description: '',
      status: 'not_started',
      responsibleId: '',
      estimateHours: 0
    };
    setTasks([...tasks, newTask]);
  };

  const updateTask = (id: string, field: keyof Task, value: any) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, [field]: value } : t));
  };

  const removeTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const handleSave = () => {
    if (!requirement) return;

    updateRequirement({
      id: requirement.id,
      tasks: tasks,
      startDate: dates.startDate,
      estimatedEndDate: dates.estimatedEndDate
    }, {
      onSuccess: () => {
        // Optionally show success toast
        navigate(`/project/${projectId}`);
      }
    });
  };

  // Only render if we have data and status is planning (based on prompt instruction "Let's start with the planning screen")
  // In a full implementation, we might render different components for different statuses here.
  if (isLoading || !requirement) return <div className="text-center p-10 text-slate-500">Carregando...</div>;
  if (requirement.status !== 'planning') {
    // Fallback or different view for non-planning statuses could go here
    // For now, render essentially a read-only or redirect
    return <div className="text-center p-10 text-slate-500">Esta demanda não está em fase de planejamento.</div>;
  }

  const steps = [
    { id: 1, title: 'Definição de Tarefas', icon: <ListTodo className="w-4 h-4" /> },
    { id: 2, title: 'Cronograma e Prazos', icon: <Calendar className="w-4 h-4" /> }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-brand-500/30 font-sans">
      <Header />

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mb-8 border-b border-slate-800 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <button
              onClick={() => navigate(`/project/${projectId}`)}
              className="flex items-center text-sm text-slate-500 hover:text-white mb-4 transition-colors"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Voltar para {project?.title}
            </button>
            <span className="text-brand-400 text-sm font-semibold tracking-wider uppercase">Planejamento</span>
            <h1 className="text-3xl font-bold text-white mt-1">{requirement.title}</h1>
          </div>
          <div className="flex items-center space-x-2">
            <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wide">
              Fase de Planejamento
            </span>
          </div>
        </div>

        {/* Context Box (Read-only Summary) */}
        <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-6 mb-10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-50">
            <FileText className="w-20 h-20 text-slate-800" />
          </div>
          <h3 className="text-lg font-bold text-white mb-4 flex items-center">
            <FileText className="w-5 h-5 mr-2 text-brand-400" />
            Contexto da Demanda
          </h3>

          <div className="grid md:grid-cols-3 gap-6 text-sm relative z-10">
            <div>
              <h4 className="text-slate-500 font-medium mb-1">Problema</h4>
              <p className="text-slate-300 leading-relaxed">{requirement.problem || 'Não informado.'}</p>
            </div>
            <div>
              <h4 className="text-slate-500 font-medium mb-1">Objetivo</h4>
              <p className="text-slate-300 leading-relaxed">{requirement.objective || 'Não informado.'}</p>
            </div>
            <div>
              <h4 className="text-slate-500 font-medium mb-1">Resultado Esperado</h4>
              <p className="text-slate-300 leading-relaxed">{requirement.expectedResult || 'Não informado.'}</p>
            </div>
          </div>

          {requirement.acceptanceCriteria && requirement.acceptanceCriteria.length > 0 && (
            <div className="mt-6 pt-4 border-t border-slate-800 relative z-10">
              <h4 className="text-slate-500 font-medium mb-2 text-sm">Critérios de Aceitação</h4>
              <ul className="list-disc list-inside space-y-1 text-slate-300 text-sm">
                {requirement.acceptanceCriteria.map((c, i) => <li key={i}>{c}</li>)}
              </ul>
            </div>
          )}
        </div>

        {/* Planning Form */}
        <div className="flex flex-col lg:flex-row gap-8">

          {/* Left: Stepper */}
          <div className="w-full lg:w-1/4">
            <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-6 sticky top-24">
              <div className="space-y-6">
                {steps.map((step, index) => {
                  const isActive = step.id === currentStep;
                  const isCompleted = step.id < currentStep;

                  return (
                    <div key={step.id} className="relative flex items-center cursor-pointer" onClick={() => setCurrentStep(step.id)}>
                      {index !== steps.length - 1 && (
                        <div className={`absolute left-4 top-8 w-0.5 h-10 -mb-4 ${isCompleted ? 'bg-brand-500' : 'bg-slate-800'}`}></div>
                      )}
                      <div className={`
                        w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mr-3 border-2 transition-all
                        ${isActive ? 'border-brand-500 text-white bg-brand-500/20 shadow-[0_0_10px_rgba(142,36,255,0.3)]' :
                          isCompleted ? 'border-brand-500 bg-brand-500 text-white' : 'border-slate-700 text-slate-500 bg-slate-800'}
                      `}>
                        {isCompleted ? <Check className="w-4 h-4" /> : step.icon}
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

          {/* Right: Steps Content */}
          <div className="w-full lg:w-3/4">
            <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-8 min-h-[500px] flex flex-col">

              {/* Step 1: Tasks */}
              {currentStep === 1 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-white">Tarefas do Planejamento</h2>
                    <Button onClick={handleAddTask} variant="secondary" className="h-10 px-4">
                      <Plus className="w-4 h-4 mr-2" /> Adicionar Tarefa
                    </Button>
                  </div>

                  <div className="space-y-4">
                    {tasks.length === 0 ? (
                      <div className="text-center py-10 border border-dashed border-slate-800 rounded-xl text-slate-500">
                        Nenhuma tarefa definida. Comece adicionando tarefas para este requisito.
                      </div>
                    ) : (
                      tasks.map((task, index) => (
                        <div key={task.id} className="bg-slate-800/30 border border-slate-700 rounded-xl p-4 transition-all hover:border-slate-600">
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                            {/* First Row: Title & Actions */}
                            <div className="md:col-span-12 flex justify-between gap-4">
                              <Input
                                label={index === 0 ? "Título da Tarefa" : ""}
                                value={task.title}
                                onChange={(e) => updateTask(task.id, 'title', e.target.value)}
                                placeholder="Título da tarefa..."
                                className="bg-slate-950"
                              />
                              <button
                                onClick={() => removeTask(task.id)}
                                className="text-slate-500 hover:text-red-400 p-2 mt-auto mb-1 rounded-lg hover:bg-slate-800 transition-colors"
                                title="Remover"
                              >
                                <Trash2 className="w-5 h-5" />
                              </button>
                            </div>

                            {/* Second Row: Description (Full Width) */}
                            <div className="md:col-span-12">
                              <label className="block text-sm font-medium text-slate-300 mb-1.5">{index === 0 ? "Descrição" : ""}</label>
                              <textarea
                                value={task.description}
                                onChange={(e) => updateTask(task.id, 'description', e.target.value)}
                                className="block w-full rounded-xl border border-slate-700 bg-slate-950 py-2 px-3 text-slate-100 placeholder:text-slate-500 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 focus:outline-none transition-all h-20 resize-none text-sm"
                                placeholder="Detalhes técnicos..."
                              />
                            </div>

                            {/* Third Row: Status, Responsible, Estimate */}
                            <div className="md:col-span-4">
                              <label className="block text-sm font-medium text-slate-300 mb-1.5">{index === 0 ? "Status" : ""}</label>
                              <select
                                value={task.status}
                                onChange={(e) => updateTask(task.id, 'status', e.target.value)}
                                className="block w-full rounded-xl border border-slate-700 bg-slate-950 py-3 px-3 text-slate-100 focus:border-brand-500 focus:ring-1 focus:ring-brand-500 focus:outline-none text-sm"
                              >
                                <option value="not_started">Não Iniciada</option>
                                <option value="in_progress">Em Progresso</option>
                                <option value="completed">Concluída</option>
                              </select>
                            </div>
                            <div className="md:col-span-5">
                              <UserSelect
                                label={index === 0 ? "Responsável" : ""}
                                users={users}
                                value={task.responsibleId}
                                onChange={(val) => updateTask(task.id, 'responsibleId', val)}
                                placeholder="Selecione..."
                              />
                            </div>
                            <div className="md:col-span-3">
                              <Input
                                label={index === 0 ? "Est. (h)" : ""}
                                type="number"
                                value={task.estimateHours}
                                onChange={(e) => updateTask(task.id, 'estimateHours', Number(e.target.value))}
                                placeholder="0"
                                className="bg-slate-950"
                                min={0}
                              />
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* Step 2: Timeline */}
              {currentStep === 2 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                  <h2 className="text-xl font-bold text-white mb-6">Cronograma da Demanda</h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Input
                      type="date"
                      label="Data de Início Planejada"
                      value={dates.startDate}
                      onChange={(e) => setDates({ ...dates, startDate: e.target.value })}
                      icon={<Calendar className="w-5 h-5" />}
                    />
                    <Input
                      type="date"
                      label="Data de Entrega Estimada"
                      value={dates.estimatedEndDate}
                      onChange={(e) => setDates({ ...dates, estimatedEndDate: e.target.value })}
                      icon={<Clock className="w-5 h-5" />}
                    />
                  </div>

                  <div className="mt-8 p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl">
                    <h4 className="text-blue-400 font-medium mb-2 flex items-center">
                      <Info className="w-4 h-4 mr-2" /> Resumo do Esforço
                    </h4>
                    <div className="flex gap-8 text-sm">
                      <div>
                        <span className="text-slate-500">Total de Tarefas:</span>
                        <span className="ml-2 text-white font-semibold">{tasks.length}</span>
                      </div>
                      <div>
                        <span className="text-slate-500">Horas Estimadas:</span>
                        <span className="ml-2 text-white font-semibold">{tasks.reduce((acc, t) => acc + t.estimateHours, 0)}h</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Footer / Actions */}
              <div className="mt-auto pt-8 flex items-center justify-between border-t border-slate-800">
                <Button
                  variant="ghost"
                  onClick={() => navigate(`/project/${projectId}`)}
                  className="text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                >
                  <X className="w-4 h-4 mr-2" /> Cancelar
                </Button>

                <div className="flex gap-3">
                  {currentStep > 1 && (
                    <Button variant="secondary" onClick={() => setCurrentStep(prev => prev - 1)}>
                      Voltar
                    </Button>
                  )}

                  {currentStep < 2 ? (
                    <Button onClick={() => setCurrentStep(prev => prev + 1)}>
                      Próximo
                    </Button>
                  ) : (
                    <Button onClick={handleSave} isLoading={isPending}>
                      <Save className="w-4 h-4 mr-2" /> Salvar Planejamento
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