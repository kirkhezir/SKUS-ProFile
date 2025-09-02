import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
} from '@tanstack/react-query';
import { memberService } from '@/services/api';
import { queryKeys, cacheUtils } from '@/lib/query-config';
import type {
  Member,
  MemberCreate,
  MemberUpdate,
  MemberQueryParams,
  PaginatedResponse,
} from '@/types/api';

/**
 * Hook for getting paginated list of members
 */
export function useMembers(params: MemberQueryParams = {}) {
  return useQuery({
    queryKey: queryKeys.members.list(params),
    queryFn: () => memberService.getMembers(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

/**
 * Hook for infinite scrolling members list
 */
export function useMembersInfinite(baseParams: MemberQueryParams = {}) {
  return useInfiniteQuery({
    queryKey: [...queryKeys.members.lists(), 'infinite', baseParams],
    queryFn: ({ pageParam = 1 }) =>
      memberService.getMembers({ ...baseParams, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage: PaginatedResponse<Member>) => {
      return lastPage.pagination.has_next
        ? lastPage.pagination.page + 1
        : undefined;
    },
    staleTime: 2 * 60 * 1000,
  });
}

/**
 * Hook for getting a single member by ID
 */
export function useMember(id: number, enabled = true) {
  return useQuery({
    queryKey: queryKeys.members.detail(id),
    queryFn: () => memberService.getMember(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook for getting members by church
 */
export function useMembersByChurch(
  churchId: number,
  params: Partial<MemberQueryParams> = {}
) {
  return useQuery({
    queryKey: queryKeys.members.byChurch(churchId),
    queryFn: () => memberService.getMembersByChurch(churchId, params),
    enabled: !!churchId,
    staleTime: 2 * 60 * 1000,
  });
}

/**
 * Hook for getting members by status
 */
export function useMembersByStatus(
  status: string,
  params: Partial<MemberQueryParams> = {}
) {
  return useQuery({
    queryKey: queryKeys.members.byStatus(status),
    queryFn: () => memberService.getMembersByStatus(status, params),
    enabled: !!status,
    staleTime: 2 * 60 * 1000,
  });
}

/**
 * Hook for searching members
 */
export function useSearchMembers(query: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.members.search(query),
    queryFn: () => memberService.searchMembers(query),
    enabled: enabled && query.length >= 2, // Only search if query is at least 2 characters
    staleTime: 30 * 1000, // 30 seconds for search results
  });
}

/**
 * Hook for creating a new member
 */
export function useCreateMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (memberData: MemberCreate) =>
      memberService.createMember(memberData),
    onSuccess: (newMember: Member) => {
      // Invalidate and refetch members list
      cacheUtils.invalidateMembers();

      // Add the new member to existing cache if possible
      queryClient.setQueryData(
        queryKeys.members.detail(newMember.id),
        newMember
      );

      // If the member belongs to a church, invalidate church-related data
      if (newMember.church.id) {
        cacheUtils.invalidateChurchData(newMember.church.id);
      }
    },
  });
}

/**
 * Hook for updating a member
 */
export function useUpdateMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: MemberUpdate }) =>
      memberService.updateMember(id, data),
    onSuccess: (updatedMember: Member, { id }) => {
      // Update the member in cache
      queryClient.setQueryData(queryKeys.members.detail(id), updatedMember);

      // Invalidate members lists to reflect changes
      queryClient.invalidateQueries({ queryKey: queryKeys.members.lists() });

      // If the member belongs to a church, invalidate church-related data
      if (updatedMember.church.id) {
        cacheUtils.invalidateChurchData(updatedMember.church.id);
      }
    },
  });
}

/**
 * Hook for deleting a member
 */
export function useDeleteMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => memberService.deleteMember(id),
    onSuccess: (_, id) => {
      // Remove the member from cache
      queryClient.removeQueries({ queryKey: queryKeys.members.detail(id) });

      // Invalidate members lists
      cacheUtils.invalidateMembers();

      // Invalidate analytics that might be affected
      cacheUtils.invalidateAnalytics();
    },
  });
}

/**
 * Hook for bulk deleting members
 */
export function useBulkDeleteMembers() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (memberIds: number[]) =>
      memberService.bulkDeleteMembers(memberIds),
    onSuccess: (_, memberIds) => {
      // Remove all deleted members from cache
      memberIds.forEach(id => {
        queryClient.removeQueries({ queryKey: queryKeys.members.detail(id) });
      });

      // Invalidate all member-related queries
      cacheUtils.invalidateMembers();
      cacheUtils.invalidateAnalytics();
    },
  });
}
