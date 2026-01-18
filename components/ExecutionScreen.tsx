import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Boxes,
  ChevronLeft,
  User as UserIcon,
  Info,
  CheckCircle2,
  AlertCircle,
  X,
  Activity,
  FileText
} from 'lucide-react';
import { Button } from './UIComponents';
import { useAuth } from '../context/AuthContext';
import { useProject, useRequirement, useUpdateRequirement, useUsers } from '../hooks/useProject';
import { Task } from '../types';
import { Header } from './Header';

export const ExecutionScreen: React.FC = () => {
  const { projectId, requirementId } = useParams<{ projectId: string; requirementId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: project } = useProject(projectId || '');
  const { data: requirement, isLoading } = useRequirement(requirementId || '');
  const { data: users } = useUsers();
  const { mutate: updateRequirement, isPending: isUpdating } = useUpdateRequirement();

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isCancelConfirmOpen, setIsCancelConfirmOpen] = useState(false);

  // Form state for Modal
  const [modalForm, setModalForm] = useState<{
    status: Task['status'];
    responsibleId: string;
    newEstimate: string;
  }>({ status: 'not_started', responsibleId: '', newEstimate: '' });

  useEffect(() => {
    if (selectedTask) {
      setModalForm({
        status: selectedTask.status,
        responsibleId: selectedTask.responsibleId,
        newEstimate: selectedTask.newEstimate ? String(selectedTask.newEstimate) : ''
      });
    }
  }, [selectedTask]);

  const getTaskStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'not_started': return 'bg-slate-800 text-slate-400 border-slate-700';
      case 'in_progress': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'completed': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'cancelled': return 'bg-red-500/10 text-red-400 border-red-500/20';
      default: return 'bg-slate-800 text-slate-400';
    }
  };

  const getTaskStatusLabel = (status: Task['status']) => {
    switch (status) {
      case 'not_started': return 'Não Iniciado';
      case 'in_progress': return 'Em Andamento';
      case 'completed': return 'Concluído';
      case 'cancelled': return 'Cancelado';
      default: return status;
    }
  };

  const handleSaveChanges = () => {
    if (!selectedTask || !requirement) return;

    const updatedTasks = requirement.tasks?.map(t => {
      if (t.id === selectedTask.id) {
        return {
          ...t,
          status: modalForm.status,
          responsibleId: modalForm.responsibleId,
          newEstimate: modalForm.newEstimate ? Number(modalForm.newEstimate) : undefined
        };
      }
      return t;
    }) || [];

    updateRequirement({
      id: requirement.id,
      tasks: updatedTasks
    }, {
      onSuccess: () => {
        setSelectedTask(null);
      }
    });
  };

  const handleCancelTask = () => {
    if (!selectedTask || !requirement) return;

    const updatedTasks = requirement.tasks?.map(t => {
      if (t.id === selectedTask.id) {
        return { ...t, status: 'cancelled' as const };
      }
      return t;
    }) || [];

    updateRequirement({
      id: requirement.id,
      tasks: updatedTasks
    }, {
      onSuccess: () => {
        setIsCancelConfirmOpen(false);
        setSelectedTask(null);
      }
    });
  };

  const handleFinishExecution = () => {
    if (!requirement) return;

    updateRequirement({
      id: requirement.id,
      status: 'completed',
      completionPercentage: 100,
      completionDate: new Date().toISOString()
    }, {
      onSuccess: () => {
        navigate(`/project/${projectId}`);
      }
    });
  };

  const getUserById = (id: string) => users?.find(u => u.id === id);

  if (isLoading || !requirement) return <div className="text-center p-10 text-slate-500">Carregando...</div>;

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
            <div className="flex items-center space-x-2">
              <span className="text-brand-400 text-sm font-semibold tracking-wider uppercase">Execução</span>
              <div className="h-1 w-1 bg-slate-600 rounded-full"></div>
              <span className="text-slate-400 text-sm">{requirement.stack.toUpperCase()}</span>
            </div>
            <h1 className="text-3xl font-bold text-white mt-1">{requirement.title}</h1>
          </div>
          <div className="flex items-center space-x-4">
            <span className="bg-brand-500/10 text-brand-400 border border-brand-500/20 px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wide flex items-center">
              <Activity className="w-3 h-3 mr-1.5" />
              {requirement.status === 'completed' ? 'Concluído' : 'Em Andamento'}
            </span>
            {requirement.status !== 'completed' && (
              <Button onClick={handleFinishExecution} isLoading={isUpdating}>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Finalizar Execução
              </Button>
            )}
          </div>
        </div>

        {/* Summary Box */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-slate-900/50 rounded-xl border border-slate-800 p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-brand-400" />
              Resumo da Demanda
            </h3>
            <div className="space-y-4">
              <div>
                <span className="text-xs text-slate-500 uppercase font-semibold">Objetivo</span>
                <p className="text-slate-300 mt-1">{requirement.objective}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="text-xs text-slate-500 uppercase font-semibold">Problema</span>
                  <p className="text-slate-300 mt-1 text-sm">{requirement.problem}</p>
                </div>
                <div>
                  <span className="text-xs text-slate-500 uppercase font-semibold">Resultado Esperado</span>
                  <p className="text-slate-300 mt-1 text-sm">{requirement.expectedResult}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-brand-900/30 to-slate-900 rounded-xl border border-brand-500/20 p-6 flex flex-col justify-center items-center text-center relative overflow-hidden group">
            <div className="absolute top-0 right-0 -mr-10 -mt-10 w-32 h-32 bg-brand-500/10 rounded-full blur-3xl group-hover:bg-brand-500/20 transition-all"></div>

            <Info className="w-10 h-10 text-brand-400 mb-4" />
            <h4 className="text-white font-bold text-lg mb-2">Contexto do Projeto</h4>
            <p className="text-slate-400 text-sm mb-6">Acesse a documentação completa e diretrizes.</p>

            <button className="text-brand-300 font-medium hover:text-white hover:bg-brand-500/10 px-4 py-2 rounded-lg transition-colors border border-brand-500/30 flex items-center text-sm">
              Saiba mais sobre o projeto <ChevronLeft className="w-4 h-4 rotate-180 ml-1" />
            </button>
          </div>
        </div>

        {/* Task Table */}
        <div className="bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center">
            <h3 className="font-bold text-white">Lista de Tarefas</h3>
            <span className="text-xs text-slate-500">{requirement.tasks?.length || 0} tarefas</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-900/80 border-b border-slate-700 text-xs uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4 font-semibold">Tarefa</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Responsável</th>
                  <th className="px-6 py-4 font-semibold">Estimativa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {(!requirement.tasks || requirement.tasks.length === 0) ? (
                  <tr><td colSpan={4} className="px-6 py-8 text-center text-slate-500">Nenhuma tarefa cadastrada.</td></tr>
                ) : (
                  requirement.tasks.map(task => {
                    const responsible = getUserById(task.responsibleId);
                    return (
                      <tr
                        key={task.id}
                        className="hover:bg-slate-800/50 transition-colors cursor-pointer group"
                        onClick={() => setSelectedTask(task)}
                      >
                        <td className="px-6 py-4">
                          <div className="font-medium text-slate-200 group-hover:text-brand-300 transition-colors">{task.title}</div>
                          <div className="text-xs text-slate-500 truncate max-w-xs">{task.description}</div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getTaskStatusColor(task.status)}`}>
                            {getTaskStatusLabel(task.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            {responsible ? (
                              <>
                                <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-[10px] text-white font-bold mr-2">
                                  {responsible.name.substring(0, 2).toUpperCase()}
                                </div>
                                <span className="text-sm text-slate-300">{responsible.name}</span>
                              </>
                            ) : (
                              <span className="text-sm text-slate-500 italic">Não atribuído</span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-300">
                          {task.estimateHours}h
                          {task.newEstimate && (
                            <span className="ml-2 text-xs text-slate-500 line-through">
                              (Rev: {task.newEstimate}h)
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>

      {/* Jira-Style Modal */}
      {selectedTask && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedTask(null)}
          ></div>

          <div className="relative bg-slate-900 rounded-2xl border border-slate-700 shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto flex flex-col animate-in fade-in zoom-in-95 duration-200">

            {/* Modal Header */}
            <div className="sticky top-0 z-10 bg-slate-900 border-b border-slate-800 px-6 py-4 flex justify-between items-start">
              <div className="pr-8">
                <div className="flex items-center space-x-2 text-xs text-slate-500 mb-2">
                  <span className="uppercase font-bold tracking-wider">{project?.title}</span>
                  <span>/</span>
                  <span>{requirement.title}</span>
                  <span>/</span>
                  <span className="text-slate-300">TASK-{selectedTask.id.split('-')[1] || '01'}</span>
                </div>
                <h2 className="text-xl font-bold text-white leading-tight">{selectedTask.title}</h2>
              </div>
              <button
                onClick={() => setSelectedTask(null)}
                className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">

              {/* Left Column (Main Content) */}
              <div className="md:col-span-2 space-y-6">
                <div>
                  <h4 className="text-sm font-semibold text-white mb-2">Descrição</h4>
                  <div className="bg-slate-950/50 rounded-xl p-4 border border-slate-800 text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                    {selectedTask.description || 'Sem descrição fornecida.'}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-white mb-2">Comentários</h4>
                  <div className="flex items-start space-x-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-xs font-bold text-white">
                      {user?.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-grow">
                      <input
                        type="text"
                        placeholder="Adicione um comentário..."
                        className="w-full bg-slate-800 border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:ring-1 focus:ring-brand-500 focus:border-brand-500 placeholder-slate-500"
                      />
                      <p className="text-xs text-slate-500 mt-1">Pressione Enter para enviar</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column (Sidebar Details) */}
              <div className="space-y-6">

                {/* Status Selector */}
                <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Status</label>
                  <select
                    value={modalForm.status}
                    onChange={(e) => setModalForm({ ...modalForm, status: e.target.value as any })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:ring-brand-500 focus:border-brand-500"
                  >
                    <option value="not_started">Não Iniciado</option>
                    <option value="in_progress">Em Andamento</option>
                    <option value="completed">Concluído</option>
                    <option value="cancelled">Cancelado</option>
                  </select>
                </div>

                {/* Assignee Selector */}
                <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Responsável</label>
                  <div className="flex items-center space-x-2 mb-2">
                    {modalForm.responsibleId ? (
                      <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs text-white font-bold border border-slate-600">
                        {getUserById(modalForm.responsibleId)?.name.substring(0, 2).toUpperCase()}
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-slate-800 border border-dashed border-slate-600 flex items-center justify-center">
                        <UserIcon className="w-4 h-4 text-slate-500" />
                      </div>
                    )}
                    <select
                      value={modalForm.responsibleId}
                      onChange={(e) => setModalForm({ ...modalForm, responsibleId: e.target.value })}
                      className="flex-grow bg-transparent border-none text-sm text-brand-300 font-medium focus:ring-0 cursor-pointer hover:underline p-0"
                    >
                      <option value="" className="bg-slate-900 text-slate-400">Não atribuído</option>
                      {users?.map(u => (
                        <option key={u.id} value={u.id} className="bg-slate-900 text-white">{u.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Estimates */}
                <div className="bg-slate-800/30 p-4 rounded-xl border border-slate-700/50">
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">Estimativa (Horas)</label>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs text-slate-500 block mb-1">Original</span>
                      <div className="bg-slate-900/50 border border-slate-800 rounded px-3 py-2 text-sm text-slate-400">
                        {selectedTask.estimateHours}h
                      </div>
                    </div>
                    <div>
                      <span className="text-xs text-brand-400 block mb-1">Nova Est.</span>
                      <input
                        type="number"
                        value={modalForm.newEstimate}
                        onChange={(e) => setModalForm({ ...modalForm, newEstimate: e.target.value })}
                        placeholder="-"
                        className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-sm text-white focus:border-brand-500 focus:ring-1 focus:ring-brand-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800">
                  <div className="text-xs text-slate-500">
                    <p>Criado em: {new Date().toLocaleDateString()}</p>
                    <p>Atualizado: Agora mesmo</p>
                  </div>
                </div>

              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-slate-900 border-t border-slate-800 px-6 py-4 flex justify-between items-center rounded-b-2xl">
              <button
                onClick={() => setIsCancelConfirmOpen(true)}
                className="text-red-400 hover:text-red-300 hover:bg-red-500/10 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Cancelar Tarefa
              </button>
              <div className="flex space-x-3">
                <Button variant="ghost" onClick={() => setSelectedTask(null)}>Fechar</Button>
                <Button onClick={handleSaveChanges}>Salvar Alterações</Button>
              </div>
            </div>

            {/* Confirmation Modal (Nested) */}
            {isCancelConfirmOpen && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/80 backdrop-blur-sm rounded-2xl">
                <div className="bg-slate-900 border border-slate-700 p-6 rounded-xl max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200">
                  <div className="flex items-center space-x-3 mb-4 text-red-400">
                    <AlertCircle className="w-6 h-6" />
                    <h3 className="font-bold text-lg">Cancelar Tarefa?</h3>
                  </div>
                  <p className="text-slate-300 mb-6 text-sm">
                    Tem certeza que deseja cancelar esta tarefa? Ela será marcada como cancelada e não contará para o progresso.
                  </p>
                  <div className="flex justify-end space-x-3">
                    <Button variant="secondary" onClick={() => setIsCancelConfirmOpen(false)}>Voltar</Button>
                    <button
                      onClick={handleCancelTask}
                      className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
                    >
                      Sim, cancelar
                    </button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};