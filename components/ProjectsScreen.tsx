import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Filter,
  Calendar,
  Users,
  AlertCircle,
  CheckCircle2,
  Clock,
  PauseCircle,
  Briefcase
} from 'lucide-react';
import { Button } from './UIComponents';
import { useAuth } from '../context/AuthContext';
import { useProject } from '../hooks/useProject';
import { Project } from '../types';
import { Header } from './Header';

const StatusBadge = ({ status }: { status: Project['status'] }) => {
  const styles = {
    active: 'bg-brand-500/10 text-brand-400 border-brand-500/20',
    completed: 'bg-green-500/10 text-green-400 border-green-500/20',
    on_hold: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  };

  const labels = {
    active: 'Em Andamento',
    completed: 'Concluído',
    on_hold: 'Pausado',
  };

  const icons = {
    active: <Clock className="w-3 h-3 mr-1" />,
    completed: <CheckCircle2 className="w-3 h-3 mr-1" />,
    on_hold: <PauseCircle className="w-3 h-3 mr-1" />,
  };

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border flex items-center ${styles[status]}`}>
      {icons[status]}
      {labels[status]}
    </span>
  );
};

export const ProjectsScreen: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: projects, isLoading } = useProject();

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [onlyMyProjects, setOnlyMyProjects] = useState(false);
  const [demandFilter, setDemandFilter] = useState<'all' | 'in_progress' | 'completed' | 'overdue'>('all');

  // Filter Logic
  const filteredProjects = projects?.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesOwner = onlyMyProjects ? project.isOwner : true;

    let matchesDemand = true;
    const isOverdue = new Date(project.dueDate) < new Date() && project.status !== 'completed';

    if (demandFilter === 'in_progress') {
      matchesDemand = project.status === 'active';
    } else if (demandFilter === 'completed') {
      matchesDemand = project.status === 'completed';
    } else if (demandFilter === 'overdue') {
      matchesDemand = isOverdue;
    }

    return matchesSearch && matchesOwner && matchesDemand;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-brand-500/30">
      <Header
        navigation={
          <>
            <a href="#" className="border-brand-500 text-white inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
              Projetos
            </a>
            <a href="#" className="border-transparent text-slate-400 hover:border-slate-700 hover:text-slate-200 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors">
              Equipe
            </a>
            <button
              onClick={() => navigate('/documentation')}
              className="border-transparent text-slate-400 hover:border-slate-700 hover:text-slate-200 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors"
            >
              Documentação
            </button>
          </>
        }
      />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Projetos</h1>
            <p className="text-slate-500 mt-1">Gerencie e acompanhe o progresso do seu portfólio.</p>
          </div>
          <Button className="shadow-[0_0_20px_rgba(124,10,245,0.4)]">
            <Plus className="w-4 h-4 mr-2" /> Novo Projeto
          </Button>
        </div>

        {/* Filters & Search Bar */}
        <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 mb-8 backdrop-blur-sm">
          <div className="flex flex-col lg:flex-row gap-4 justify-between items-center">

            {/* Search Input */}
            <div className="relative w-full lg:w-96 group">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-500 group-focus-within:text-brand-400 transition-colors" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-950 border border-slate-700 text-slate-200 rounded-xl block w-full pl-10 p-2.5 text-sm focus:ring-1 focus:ring-brand-500 focus:border-brand-500 placeholder-slate-600 transition-all shadow-inner"
                placeholder="Buscar projetos, tags ou descrições..."
              />
            </div>

            {/* Toggles/Filters */}
            <div className="flex flex-wrap lg:flex-nowrap items-center gap-3 w-full lg:w-auto">
              <div className="flex items-center space-x-2 text-sm text-slate-400 pr-2 border-r border-slate-700">
                <Filter className="w-4 h-4" />
                <span className="hidden sm:inline">Filtros:</span>
              </div>

              <button
                onClick={() => setOnlyMyProjects(!onlyMyProjects)}
                className={`
                    flex items-center px-4 py-2 rounded-lg text-sm font-medium transition-all border
                    ${onlyMyProjects
                    ? 'bg-brand-500/20 text-brand-300 border-brand-500/50 shadow-[0_0_15px_rgba(142,36,255,0.15)]'
                    : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:bg-slate-800 hover:text-slate-200'}
                  `}
              >
                <Users className="w-4 h-4 mr-2" />
                Meus Projetos
              </button>

              <div className="flex items-center space-x-2 bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-1">
                <label htmlFor="demand-filter" className="text-sm text-slate-400 font-medium whitespace-nowrap">Demanda:</label>
                <select
                  id="demand-filter"
                  value={demandFilter}
                  onChange={(e) => setDemandFilter(e.target.value as any)}
                  className="bg-transparent border-none text-sm text-white focus:ring-0 cursor-pointer py-1"
                >
                  <option value="all" className="bg-slate-800">Todas</option>
                  <option value="in_progress" className="bg-slate-800">Em andamento</option>
                  <option value="completed" className="bg-slate-800">Concluído</option>
                  <option value="overdue" className="bg-slate-800">Atrasado</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Projects Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-64 bg-slate-900/50 rounded-2xl animate-pulse border border-slate-800"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects?.map((project) => (
              <div
                key={project.id}
                onClick={() => navigate(`/project/${project.id}`)}
                className="group bg-slate-900/50 rounded-2xl border border-slate-800 hover:border-brand-500/50 p-6 transition-all duration-300 hover:shadow-[0_0_20px_rgba(142,36,255,0.1)] hover:-translate-y-1 flex flex-col h-full cursor-pointer"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2 bg-slate-800 rounded-lg group-hover:bg-brand-500/20 transition-colors">
                    <Briefcase className="w-6 h-6 text-slate-400 group-hover:text-brand-400" />
                  </div>
                  <StatusBadge status={project.status} />
                </div>

                <h3 className="text-xl font-semibold text-white mb-2 group-hover:text-brand-300 transition-colors">{project.title}</h3>
                <p className="text-slate-400 text-sm mb-6 flex-grow line-clamp-3 leading-relaxed">
                  {project.description}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {project.tags.map(tag => (
                    <span key={tag} className="text-xs bg-slate-800 text-slate-300 px-2 py-1 rounded border border-slate-700">
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Footer Info */}
                <div className="flex items-center justify-between pt-4 border-t border-slate-800/80 mt-auto">
                  <div className="flex items-center text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5 mr-1.5" />
                    {new Date(project.dueDate).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}
                  </div>

                  <div className="flex items-center space-x-3">
                    {project.pendingDeliverables > 0 && (
                      <div className="flex items-center text-xs text-orange-400 font-medium bg-orange-500/10 px-2 py-0.5 rounded-md border border-orange-500/20" title="Pendências">
                        <AlertCircle className="w-3.5 h-3.5 mr-1" />
                        {project.pendingDeliverables}
                      </div>
                    )}

                    <div className="flex -space-x-2">
                      {[...Array(Math.min(3, project.teamSize))].map((_, i) => (
                        <div key={i} className="w-7 h-7 rounded-full bg-slate-700 border-2 border-slate-900 flex items-center justify-center text-[10px] text-white font-medium">
                          {['AB', 'JD', 'TS'][i]}
                        </div>
                      ))}
                      {project.teamSize > 3 && (
                        <div className="w-7 h-7 rounded-full bg-slate-800 border-2 border-slate-900 flex items-center justify-center text-[10px] text-slate-400">
                          +{project.teamSize - 3}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && filteredProjects?.length === 0 && (
          <div className="text-center py-20 bg-slate-900/30 rounded-2xl border border-slate-800 border-dashed">
            <div className="bg-slate-800/50 p-4 rounded-full inline-block mb-4">
              <Search className="w-8 h-8 text-slate-500" />
            </div>
            <h3 className="text-lg font-medium text-white">Nenhum projeto encontrado</h3>
            <p className="text-slate-500 mt-2">Tente ajustar seus filtros ou termos de busca.</p>
            <Button
              variant="outline"
              className="mt-6"
              onClick={() => {
                setSearchTerm('');
                setOnlyMyProjects(false);
                setDemandFilter('all');
              }}
            >
              Limpar Filtros
            </Button>
          </div>
        )}
      </main>
    </div>
  );
};