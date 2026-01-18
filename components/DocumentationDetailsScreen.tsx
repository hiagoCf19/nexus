import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Calendar,
    User as UserIcon,
    Book,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDocumentationDetail, useProject, useUsers } from '../hooks/useProject';
import { Header } from './Header';

export const DocumentationDetailsScreen: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();

    const { data: doc, isLoading } = useDocumentationDetail(id || '');
    const { data: projects } = useProject();
    const { data: users } = useUsers();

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
            default: return 'bg-slate-800 text-slate-400 border-slate-700';
        }
    };

    const getUserName = (id: string) => users?.find(u => u.id === id)?.name || 'Desconhecido';
    const getProjectName = (id?: string) => {
        if (!id) return 'Avulso/Livre';
        return projects?.find(p => p.id === id)?.title || 'Projeto Desconhecido';
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center">
                <div className="text-slate-500 animate-pulse flex items-center gap-2">
                    Carregando documentação...
                </div>
            </div>
        );
    }

    if (!doc) {
        return (
            <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-slate-400">
                <p className="mb-4">Documento não encontrado.</p>
                <button onClick={() => navigate('/documentation')} className="text-brand-400 hover:underline">Voltar</button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-slate-200 selection:bg-brand-500/30 font-sans">
            <Header />

            <main className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8">

                {/* Header Actions */}
                <div className="flex justify-between items-center mb-6">
                    <button
                        onClick={() => navigate('/documentation')}
                        className="flex items-center text-sm text-slate-500 hover:text-brand-400 transition-colors group"
                    >
                        <ArrowLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" />
                        Voltar para Listagem
                    </button>
                    <div className="flex gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${getTypeColor(doc.type)}`}>
                            {getTypeName(doc.type)}
                        </span>
                    </div>
                </div>

                {/* Document Title & Meta */}
                <div className="mb-8 border-b border-slate-800 pb-8">
                    <h1 className="text-4xl font-extrabold text-white mb-6 tracking-tight leading-tight">{doc.name}</h1>

                    <div className="flex flex-wrap gap-6 text-sm text-slate-400">
                        <div className="flex items-center">
                            <UserIcon className="w-4 h-4 mr-2 text-slate-500" />
                            <span>Criado por <strong className="text-slate-300">{getUserName(doc.createdById)}</strong></span>
                        </div>
                        <div className="flex items-center">
                            <Calendar className="w-4 h-4 mr-2 text-slate-500" />
                            <span>{new Date(doc.createdAt).toLocaleDateString()}</span>
                        </div>
                        {doc.projectId && (
                            <div className="flex items-center">
                                <Book className="w-4 h-4 mr-2 text-brand-500" />
                                <span className="text-brand-300">{getProjectName(doc.projectId)}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Content Viewer */}
                <article className="prose prose-invert prose-slate max-w-none">
                    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 shadow-sm">
                        {doc.markdownContent ? (
                            <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-slate-300">
                                {doc.markdownContent}
                            </pre>
                        ) : (
                            <div className="text-center py-10 text-slate-500 italic">
                                Este documento não possui conteúdo ou não pôde ser carregado.
                            </div>
                        )}
                    </div>
                </article>
            </main>
        </div>
    );
};