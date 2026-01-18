import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  Plus,
  FileText,
  Book,
  Eye,
} from 'lucide-react';
import { Button } from './UIComponents';
import { useAuth } from '../context/AuthContext';
import { useProject, useUsers, useDocumentation } from '../hooks/useProject';
import { DocumentationType } from '../types';
import { Header } from './Header';

export const DocumentationScreen: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: docs, isLoading: isDocsLoading } = useDocumentation();
  const { data: projects } = useProject();
  const { data: users } = useUsers();

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | DocumentationType | string>('all');
  const [creatorFilter, setCreatorFilter] = useState<'all' | string>('all');
  const [projectFilter, setProjectFilter] = useState<'all' | 'free' | string>('all');

  const getTypeName = (type: string) => {
    switch (type) {
      case 'Tutorial': return 'Tutorial';
      case 'Update': return 'Atualização';
      case 'Integration': return 'Integração';
      case 'onboarding': return 'Onboarding';
      case 'release': return 'Atualização';
      case 'architecture': return 'Arquitetura';
      case 'handover': return 'Handover';
      case 'free': return 'Livre';
      default: return type;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'Tutorial':
      case 'onboarding': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'Update':
      case 'release': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
      case 'Integration':
      case 'integration': return 'bg-green-500/10 text-green-400 border-green-500/20';
      case 'architecture': return 'bg-orange-500/10 text-orange-400 border-orange-500/20';
      case 'handover': return 'bg-pink-500/10 text-pink-400 border-pink-500/20';
      default: return 'bg-slate-800 text-slate-400';
    }
  };

  const getUserName = (id: string) => users?.find(u => u.id === id)?.name || 'Desconhecido';
  const getProjectName = (id?: string) => {
    if (!id) return 'Avulso/Livre';
    return projects?.find(p => p.id === id)?.title || 'Projeto Desconhecido';
  };

  const filteredDocs = docs?.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || doc.type === typeFilter;
    const matchesCreator = creatorFilter === 'all' || doc.createdById === creatorFilter;

    let matchesProject = true;
    if (projectFilter === 'free') {
      matchesProject = !doc.projectId;
    } else if (projectFilter !== 'all') {
      matchesProject = doc.projectId === projectFilter;
    }

    return matchesSearch && matchesType && matchesCreator && matchesProject;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-brand-500/30 font-sans">
      <Header
        navigation={
          <>
            <button onClick={() => navigate('/projects')} className="border-transparent text-slate-400 hover:border-slate-700 hover:text-slate-200 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors">
              Projetos
            </button>
            <a href="#" className="border-transparent text-slate-400 hover:border-slate-700 hover:text-slate-200 inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors">
              Equipe
            </a>
            <button
              className="border-brand-500 text-white inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors"
            >
              Documentação
            </button>
          </>
        }
      />

      <main className="max-w-7xl mx-auto py-10 px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Documentação</h1>
            <p className="text-slate-500 mt-1">Confira a documentação dos projetos.</p>
          </div>
          <Button
            className="shadow-[0_0_20px_rgba(124,10,245,0.4)]"
            onClick={() => navigate('/documentation/new')}
          >
            <Plus className="w-4 h-4 mr-2" /> Nova Documentação
          </Button>
        </div>

        {/* Filters */}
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
                className="bg-slate-950 border border-slate-700 text-slate-200 rounded-lg block w-full pl-10 p-2 text-sm focus:ring-1 focus:ring-brand-500 focus:border-brand-500 placeholder-slate-500"
                placeholder="Buscar por nome..."
              />
            </div>

            {/* Filters Container */}
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex items-center space-x-2 text-sm text-slate-400">
                <Filter className="w-4 h-4" />
                <span>Filtros:</span>
              </div>

              {/* Type Filter */}
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as any)}
                className="bg-slate-800 border-slate-700 text-slate-300 text-sm rounded-lg focus:ring-brand-500 focus:border-brand-500 p-2"
              >
                <option value="all">Tipo: Todos</option>
                <option value="Tutorial">Tutorial</option>
                <option value="Update">Atualização</option>
                <option value="Integration">Integração</option>
                <option value="onboarding">Onboarding</option>
                <option value="architecture">Arquitetura</option>
                <option value="handover">Handover</option>
                <option value="free">Livre</option>
              </select>

              {/* Created By Filter */}
              <select
                value={creatorFilter}
                onChange={(e) => setCreatorFilter(e.target.value)}
                className="bg-slate-800 border-slate-700 text-slate-300 text-sm rounded-lg focus:ring-brand-500 focus:border-brand-500 p-2"
              >
                <option value="all">Criado por: Todos</option>
                {users?.map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>

              {/* Project Filter */}
              <select
                value={projectFilter}
                onChange={(e) => setProjectFilter(e.target.value)}
                className="bg-slate-800 border-slate-700 text-slate-300 text-sm rounded-lg focus:ring-brand-500 focus:border-brand-500 p-2"
              >
                <option value="all">Projeto: Todos</option>
                <option value="free">Avulso/Livre</option>
                {projects?.map(p => (
                  <option key={p.id} value={p.id}>{p.title}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="bg-slate-900/50 rounded-xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse table-auto">
              <thead>
                <tr className="bg-slate-900/80 border-b border-slate-700 text-xs uppercase tracking-wider text-slate-400">
                  <th className="pl-6 pr-2 py-4 font-semibold">Nome</th>
                  <th className="px-2 py-4 font-semibold">Tipo</th>
                  <th className="px-2 py-4 font-semibold">Projeto</th>
                  <th className="px-2 py-4 font-semibold">Criado por</th>
                  <th className="px-2 py-4 font-semibold">Atualizado por</th>
                  <th className="px-2 py-4 font-semibold">Criação</th>
                  <th className="px-2 py-4 font-semibold">Atualização</th>
                  <th className="px-2 py-4 font-semibold text-right pr-6">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {isDocsLoading ? (
                  <tr><td colSpan={8} className="px-6 py-8 text-center text-slate-500">Carregando documentação...</td></tr>
                ) : filteredDocs?.length === 0 ? (
                  <tr><td colSpan={8} className="px-6 py-8 text-center text-slate-500">Nenhum documento encontrado.</td></tr>
                ) : (
                  filteredDocs?.map((doc) => (
                    <tr
                      key={doc.id}
                      className="hover:bg-slate-800/50 transition-colors group"
                    >
                      <td className="pl-6 pr-2 py-4">
                        <div className="flex items-center">
                          <FileText className="w-4 h-4 mr-3 text-slate-500 group-hover:text-brand-400 transition-colors" />
                          <span className="font-medium text-white block truncate max-w-[200px]" title={doc.name}>{doc.name}</span>
                        </div>
                      </td>
                      <td className="px-2 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getTypeColor(doc.type)} whitespace-nowrap`}>
                          {getTypeName(doc.type)}
                        </span>
                      </td>
                      <td className="px-2 py-4 text-sm text-slate-300">
                        {doc.projectId ? (
                          <span className="flex items-center text-brand-300">
                            <Book className="w-3 h-3 mr-1.5" />
                            {getProjectName(doc.projectId)}
                          </span>
                        ) : (
                          <span className="text-slate-500 italic">Avulso</span>
                        )}
                      </td>
                      <td className="px-2 py-4 text-sm text-slate-300">
                        {getUserName(doc.createdById)}
                      </td>
                      <td className="px-2 py-4 text-sm text-slate-300">
                        {getUserName(doc.updatedById)}
                      </td>
                      <td className="px-2 py-4 text-xs text-slate-500">
                        {new Date(doc.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-2 py-4 text-xs text-slate-500">
                        {new Date(doc.updatedAt).toLocaleDateString()}
                      </td>
                      <td className="px-2 py-4 text-right pr-6">
                        <button
                          onClick={() => navigate(`/documentation/${doc.id}`)}
                          className="p-2 rounded-lg text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 transition-all inline-block"
                          title="Visualizar"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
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