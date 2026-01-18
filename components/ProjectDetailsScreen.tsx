import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Search,
  ChevronLeft,
  Filter,
  Info,
  Layers,
  Code2,
  Plus,
  ChevronRight,
  Boxes
} from 'lucide-react';
import { Button } from './UIComponents';
import { useAuth } from '../context/AuthContext';
import { useProject, useProjectRequirements } from '../hooks/useProject';
import { Requirement, RequirementStatus, Stack, Complexity } from '../types';
import { Header } from './Header';

export const ProjectDetailsScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const { data: project, isLoading: isProjectLoading } = useProject(id || '');
  const { data: requirements, isLoading: isReqLoading } = useProjectRequirements(id || '');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [stackFilter, setStackFilter] = useState<'all' | Stack>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | RequirementStatus>('all');
  const [complexityFilter, setComplexityFilter] = useState<'all' | Complexity>('all');

  const getStatusColor = (status: RequirementStatus) => {
    switch (status) {
      case 'planning': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'execution': return 'bg-brand-500/10 text-brand-400 border-brand-500/20';
      case 'completed': return 'bg-green-500/10 text-green-400 border-green-500/20';
      default: return 'bg-slate-800 text-slate-400';
    }
  };

  const getComplexityColor = (comp: Complexity) => {
    switch (comp) {
      case 'low': return 'text-green-400';
      case 'medium': return 'text-yellow-400';
      case 'high': return 'text-red-400';
      default: return 'text-slate-400';
    }
  };

  const filteredRequirements = requirements?.filter(req => {
    const matchesSearch = req.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStack = stackFilter === 'all' || req.stack === stackFilter;
    const matchesStatus = statusFilter === 'all' || req.status === statusFilter;
    const matchesComplexity = complexityFilter === 'all' || req.complexity === complexityFilter; // Using complexity as "State" or distinct filter

    return matchesSearch && matchesStack && matchesStatus && matchesComplexity;
  });

  const handleRequirementClick = (req: Requirement) => {
    navigate(`/project/${project?.id}/requirement/${req.id}`);
  };

  if (isProjectLoading || !project) {
    return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">Carregando...</div>;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-brand-500/30 font-sans">
      <Header
        navigation={
          <button onClick={() => navigate('/projects')} className="border-brand-500 text-white inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
            Projetos
          </button>
        }
      />

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">

        {/* Back Button */}
        <button
          onClick={() => navigate('/projects')}
          className="flex items-center text-sm text-slate-500 hover:text-white mb-6 transition-colors group"
        >
          <ChevronLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" />
          Voltar para Projetos
        </button>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-brand-400 text-sm font-semibold tracking-wider uppercase">Gerenciamento de Projetos</span>
            <h1 className="text-4xl font-bold text-white mt-1">{project.title}</h1>
          </div>
          <Button
            className="shadow-[0_0_20px_rgba(124,10,245,0.4)]"
            onClick={() => navigate(`/project/${project.id}/new-demand`)}
          >
            <Plus className="w-4 h-4 mr-2" /> Adicionar Demanda
          </Button>
        </div>

        {/* Learn Section */}
        <div className="bg-gradient-to-r from-brand-900/50 via-slate-900 to-slate-900 rounded-2xl border border-brand-500/30 p-6 mb-10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4">
            <Info className="w-6 h-6 text-brand-400" />
          </div>
          <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-brand-600/10 rounded-full blur-3xl"></div>

          <h3 className="text-xl font-bold text-white mb-2">Aprenda sobre este projeto</h3>
          <p className="text-slate-300 max-w-2xl mb-4 leading-relaxed">
            Acesse a documentação completa, guias de arquitetura e decisões técnicas para entender o contexto e contribuir de forma eficaz.
          </p>
          <button className="text-brand-300 font-medium hover:text-white hover:underline transition-colors flex items-center">
            Ver Documentação <ChevronLeft className="w-4 h-4 rotate-180 ml-1" />
          </button>
        </div>

        {/* Search & Filters */}
        <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 mb-6">
          <div className="flex flex-col xl:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-500" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-950 border border-slate-700 text-slate-200 rounded-lg block w-full pl-10 p-2 text-sm focus:ring-1 focus:ring-brand-500 focus:border-brand-500"
                placeholder="Buscar por demanda..."
              />
            </div>

            {/* Filters Container */}
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex items-center space-x-2 text-sm text-slate-400">
                <Filter className="w-4 h-4" />
                <span>Filtros:</span>
              </div>

              {/* Stack Filter */}
              <select
                value={stackFilter}
                onChange={(e) => setStackFilter(e.target.value as any)}
                className="bg-slate-800 border-slate-700 text-slate-300 text-sm rounded-lg focus:ring-brand-500 focus:border-brand-500 p-2"
              >
                <option value="all">Stack: Todas</option>
                <option value="frontend">Frontend</option>
                <option value="backend">Backend</option>
                <option value="both">Ambos</option>
              </select>

              {/* Status Filter */}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="bg-slate-800 border-slate-700 text-slate-300 text-sm rounded-lg focus:ring-brand-500 focus:border-brand-500 p-2"
              >
                <option value="all">Status: Todos</option>
                <option value="planning">Planejamento</option>
                <option value="execution">Execução</option>
                <option value="completed">Concluído</option>
              </select>

              {/* State/Complexity Filter */}
              <select
                value={complexityFilter}
                onChange={(e) => setComplexityFilter(e.target.value as any)}
                className="bg-slate-800 border-slate-700 text-slate-300 text-sm rounded-lg focus:ring-brand-500 focus:border-brand-500 p-2"
              >
                <option value="all">Complexidade: Todas</option>
                <option value="low">Baixa</option>
                <option value="medium">Média</option>
                <option value="high">Alta</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table - Optimized for width */}
        <div className="bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse table-auto">
              <thead>
                <tr className="bg-slate-900/80 border-b border-slate-700 text-xs uppercase tracking-wider text-slate-400">
                  <th className="pl-4 pr-2 py-4 font-semibold w-1/4">Título</th>
                  <th className="px-2 py-4 font-semibold w-28">Complex.</th>
                  <th className="px-2 py-4 font-semibold w-28">Stack</th>
                  <th className="px-2 py-4 font-semibold w-24">Tipo</th>
                  <th className="px-2 py-4 font-semibold w-32">Status</th>
                  <th className="px-2 py-4 font-semibold text-center w-24">%</th>
                  <th className="px-2 py-4 font-semibold w-32">Datas</th>
                  <th className="px-2 py-4 font-semibold w-12 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {isReqLoading ? (
                  <tr><td colSpan={8} className="px-6 py-8 text-center text-slate-500">Carregando requisitos...</td></tr>
                ) : filteredRequirements?.length === 0 ? (
                  <tr><td colSpan={8} className="px-6 py-8 text-center text-slate-500">Nenhum requisito encontrado.</td></tr>
                ) : (
                  filteredRequirements?.map((req) => (
                    <tr
                      key={req.id}
                      onClick={() => handleRequirementClick(req)}
                      className="hover:bg-slate-800/50 transition-colors group cursor-pointer"
                    >
                      <td className="pl-4 pr-2 py-4">
                        <span className="font-medium text-white block truncate" title={req.title}>{req.title}</span>
                        <span className="text-xs text-slate-500 truncate block">Criado por {req.createdBy.name}</span>
                      </td>
                      <td className="px-2 py-4 text-sm capitalize font-medium">
                        <span className={getComplexityColor(req.complexity)}>{req.complexity === 'low' ? 'Baixa' : req.complexity === 'medium' ? 'Média' : 'Alta'}</span>
                      </td>
                      <td className="px-2 py-4">
                        <div className="flex items-center text-slate-300 text-sm capitalize">
                          {req.stack === 'frontend' && <Layers className="w-4 h-4 mr-2 text-blue-400 shrink-0" />}
                          {req.stack === 'backend' && <Code2 className="w-4 h-4 mr-2 text-green-400 shrink-0" />}
                          {req.stack === 'both' && <Boxes className="w-4 h-4 mr-2 text-purple-400 shrink-0" />}
                          <span className="truncate">{req.stack === 'both' ? 'Fullstack' : req.stack}</span>
                        </div>
                      </td>
                      <td className="px-2 py-4 text-sm text-slate-300 truncate" title={req.type}>{req.type}</td>
                      <td className="px-2 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(req.status)} capitalize whitespace-nowrap`}>
                          {req.status === 'planning' ? 'Planejamento' :
                            req.status === 'execution' ? 'Execução' :
                              'Concluído'}
                        </span>
                      </td>
                      <td className="px-2 py-4">
                        <div className="flex flex-col items-center w-16 mx-auto">
                          <span className="text-xs text-slate-400 mb-1 font-medium">{req.completionPercentage}%</span>
                          <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-brand-500 rounded-full"
                              style={{ width: `${req.completionPercentage}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-4 text-xs text-slate-400">
                        {req.status === 'completed' && req.completionDate ? (
                          <div className="flex flex-col" title="Data de Conclusão">
                            <span className="text-green-400 font-medium">Conc: {new Date(req.completionDate).toLocaleDateString(undefined, { day: 'numeric', month: 'numeric' })}</span>
                          </div>
                        ) : (
                          <div className="flex flex-col space-y-0.5">
                            <span className="text-slate-300 whitespace-nowrap">I: {new Date(req.startDate).toLocaleDateString(undefined, { day: 'numeric', month: 'numeric' })}</span>
                            <span className="text-brand-300 whitespace-nowrap">F: {new Date(req.estimatedEndDate).toLocaleDateString(undefined, { day: 'numeric', month: 'numeric' })}</span>
                          </div>
                        )}
                      </td>
                      <td className="px-2 py-4 text-right">
                        <div className="p-2 rounded-lg text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 transition-all inline-block">
                          <ChevronRight className="w-5 h-5" />
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};