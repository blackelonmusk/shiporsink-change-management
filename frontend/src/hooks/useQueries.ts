import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Project, Stakeholder, ProjectAnalytics, UserProfile, ProjectStatus, ProjectId, StakeholderId } from '../backend';

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
    },
  });
}

export function useGetUserProjects() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Project[]>({
    queryKey: ['userProjects'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserProjects();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useGetProject(projectId: ProjectId | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Project | null>({
    queryKey: ['project', projectId?.toString()],
    queryFn: async () => {
      if (!actor || !projectId) return null;
      return actor.getProject(projectId);
    },
    enabled: !!actor && !actorFetching && projectId !== null,
  });
}

export function useCreateProject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ name, description }: { name: string; description: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createProject(name, description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProjects'] });
    },
  });
}

export function useUpdateProject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, name, description, status }: { projectId: ProjectId; name: string; description: string; status: ProjectStatus }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateProject(projectId, name, description, status);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['userProjects'] });
      queryClient.invalidateQueries({ queryKey: ['project', variables.projectId.toString()] });
    },
  });
}

export function useDeleteProject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (projectId: ProjectId) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteProject(projectId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userProjects'] });
    },
  });
}

export function useGetStakeholders(projectId: ProjectId | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Stakeholder[]>({
    queryKey: ['stakeholders', projectId?.toString()],
    queryFn: async () => {
      if (!actor || !projectId) return [];
      return actor.getStakeholders(projectId);
    },
    enabled: !!actor && !actorFetching && projectId !== null,
  });
}

export function useAddStakeholder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, name, role }: { projectId: ProjectId; name: string; role: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addStakeholder(projectId, name, role);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['stakeholders', variables.projectId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['projectAnalytics', variables.projectId.toString()] });
    },
  });
}

export function useUpdateStakeholder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, stakeholderId, engagementScore, performanceScore, comments }: { projectId: ProjectId; stakeholderId: StakeholderId; engagementScore: bigint; performanceScore: bigint; comments: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateStakeholder(projectId, stakeholderId, engagementScore, performanceScore, comments);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['stakeholders', variables.projectId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['projectAnalytics', variables.projectId.toString()] });
    },
  });
}

export function useRemoveStakeholder() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, stakeholderId }: { projectId: ProjectId; stakeholderId: StakeholderId }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.removeStakeholder(projectId, stakeholderId);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['stakeholders', variables.projectId.toString()] });
      queryClient.invalidateQueries({ queryKey: ['projectAnalytics', variables.projectId.toString()] });
    },
  });
}

export function useGetProjectAnalytics(projectId: ProjectId | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<ProjectAnalytics | null>({
    queryKey: ['projectAnalytics', projectId?.toString()],
    queryFn: async () => {
      if (!actor || !projectId) return null;
      return actor.getProjectAnalytics(projectId);
    },
    enabled: !!actor && !actorFetching && projectId !== null,
  });
}
