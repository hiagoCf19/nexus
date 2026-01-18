import React from 'react';
import { useParams } from 'react-router-dom';
import { useRequirement } from '../hooks/useProject';
import { PlanningScreen } from './PlanningScreen';
import { ExecutionScreen } from './ExecutionScreen';

export const RequirementDispatcher: React.FC = () => {
  const { requirementId } = useParams<{ requirementId: string }>();
  const { data: requirement, isLoading } = useRequirement(requirementId || '');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-slate-500 animate-pulse">Carregando detalhes da demanda...</div>
      </div>
    );
  }

  if (!requirement) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-red-400">Demanda não encontrada.</div>
      </div>
    );
  }

  // Dispatch Logic
  if (requirement.status === 'planning') {
    return <PlanningScreen />;
  }

  // Default to Execution screen for 'execution' and 'completed'
  return <ExecutionScreen />;
};