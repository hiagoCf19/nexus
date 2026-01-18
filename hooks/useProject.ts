import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { projectService } from '../services/projectService';
import { Requirement } from '../types';

export const useProject = () => {
  return useQuery({
    queryKey: ['projects'],
    queryFn: projectService.getProjects,
  });
};

export const useProjects = (id: string) => {
  return useQuery({
    queryKey: ['project', id],
    queryFn: () => projectService.getProjectById(id),
    enabled: !!id,
  });
};

export const useProjectRequirements = (projectId: string) => {
  return useQuery({
    queryKey: ['requirements', projectId],
    queryFn: () => projectService.getRequirements(projectId),
    enabled: !!projectId,
  });
};

export const useRequirement = (id: string) => {
  return useQuery({
    queryKey: ['requirement', id],
    queryFn: () => projectService.getRequirementById(id),
    enabled: !!id,
  });
};

export const useUsers = () => {
  return useQuery({
    queryKey: ['users'],
    queryFn: projectService.getUsers,
  });
};

export const useDocumentation = () => {
  return useQuery({
    queryKey: ['documentation'],
    queryFn: projectService.getDocumentation,
  });
};

export const useDocumentationDetail = (id: string) => {
  return useQuery({
    queryKey: ['documentation', id],
    queryFn: () => projectService.getDocumentationById(id),
    enabled: !!id,
  });
};

export const useCreateRequirement = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: projectService.createRequirement,
    onSuccess: (_, variables) => {
      // In a real app we would use variables.projectId to invalidate specific query
      queryClient.invalidateQueries({ queryKey: ['requirements'] });
    }
  });
};

export const useUpdateRequirement = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: projectService.updateRequirement,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['requirement', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['requirements'] });
    }
  });
};

export const useCreateDocumentation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: projectService.createDocumentation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documentation'] });
    }
  });
};