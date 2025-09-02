import { useMutation, useQueryClient } from '@tanstack/react-query';
import { memberService } from '@/services/api';
import { queryKeys, invalidateQueries } from '@/lib/query-config';
import type { CreateMemberData, UpdateMemberData, Member } from '@/types/api';

/**
 * Mutation for creating a new member
 */
export function useCreateMemberMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateMemberData) => memberService.createMember(data),
    onSuccess: (newMember: Member) => {
      // Invalidate member lists and analytics
      invalidateQueries(queryClient, [
        queryKeys.members.all(),
        ['churches', 'detail', newMember.church_id.toString(), 'statistics'],
        queryKeys.analytics.all(),
      ]);

      // Optimistically add to cache if we have the list
      const listQueryKey = queryKeys.members.list({
        churchId: newMember.churchId,
      });
      queryClient.setQueryData(
        listQueryKey,
        (
          old:
            | { pages?: Array<{ data: Member[]; meta: { total: number } }> }
            | undefined
        ) => {
          if (old?.pages) {
            // For infinite query
            const newPages = [...old.pages];
            newPages[0] = {
              ...newPages[0],
              data: [newMember, ...newPages[0].data],
              meta: {
                ...newPages[0].meta,
                total: newPages[0].meta.total + 1,
              },
            };
            return { ...old, pages: newPages };
          }
          return old;
        }
      );
    },
  });
}

/**
 * Mutation for updating an existing member
 */
export function useUpdateMemberMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateMemberData }) =>
      memberService.updateMember(id, data),
    onSuccess: (updatedMember: Member) => {
      // Update the specific member in cache
      queryClient.setQueryData(
        queryKeys.members.detail(updatedMember.id),
        updatedMember
      );

      // Invalidate lists that might contain this member
      invalidateQueries(queryClient, [
        queryKeys.members.lists(),
        [
          'churches',
          'detail',
          updatedMember.church_id.toString(),
          'statistics',
        ],
        queryKeys.analytics.all(),
      ]);

      // Update member in any list queries
      queryClient.setQueriesData(
        { queryKey: queryKeys.members.lists() },
        (
          oldData:
            | {
                pages?: Array<{ data: Member[]; meta?: unknown }>;
                data?: Member[];
              }
            | undefined
        ) => {
          if (oldData?.pages) {
            // For infinite queries
            return {
              ...oldData,
              pages: oldData.pages.map(page => ({
                ...page,
                data: page.data.map((member: Member) =>
                  member.id === updatedMember.id ? updatedMember : member
                ),
              })),
            };
          } else if (oldData?.data) {
            // For regular list queries
            return {
              ...oldData,
              data: oldData.data.map((member: Member) =>
                member.id === updatedMember.id ? updatedMember : member
              ),
            };
          }
          return oldData;
        }
      );
    },
  });
}

/**
 * Mutation for deleting a member
 */
export function useDeleteMemberMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => memberService.deleteMember(id),
    onSuccess: (_, deletedId) => {
      // Remove from cache
      queryClient.removeQueries({
        queryKey: queryKeys.members.detail(deletedId),
      });

      // Invalidate lists and analytics
      invalidateQueries(queryClient, [
        queryKeys.members.lists(),
        queryKeys.analytics.all(),
      ]);

      // Remove from list queries
      queryClient.setQueriesData(
        { queryKey: queryKeys.members.lists() },
        (
          oldData:
            | {
                pages?: Array<{ data: Member[]; meta: { total: number } }>;
                data?: Member[];
                meta?: { total: number };
              }
            | undefined
        ) => {
          if (oldData?.pages) {
            // For infinite queries
            return {
              ...oldData,
              pages: oldData.pages.map(page => ({
                ...page,
                data: page.data.filter(
                  (member: Member) => member.id !== deletedId
                ),
                meta: {
                  ...page.meta,
                  total: page.meta.total - 1,
                },
              })),
            };
          } else if (oldData?.data) {
            // For regular list queries
            return {
              ...oldData,
              data: oldData.data.filter(
                (member: Member) => member.id !== deletedId
              ),
              meta: oldData.meta
                ? {
                    ...oldData.meta,
                    total: oldData.meta.total - 1,
                  }
                : undefined,
            };
          }
          return oldData;
        }
      );
    },
  });
}
