import type { StateCreator } from 'zustand';
import type {
  RootStore,
  MembersState,
  MembersActions,
  Member,
  CreateMemberDTO,
  UpdateMemberDTO,
  QueryParams,
} from '../types';

// Members slice type combining state and actions
export interface MembersSlice extends MembersState, MembersActions {}

// Create members slice
export const createMembersSlice: StateCreator<
  RootStore,
  [['zustand/immer', never]],
  [],
  MembersSlice
> = (set, get) => ({
  // Initial state
  members: [],
  currentMember: null,
  totalMembers: 0,
  isLoading: false,
  error: null,
  filters: {
    search: '',
    status: 'all',
    church: 'all',
  },
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
  },

  // Actions
  fetchMembers: async (params?: QueryParams) => {
    set(state => {
      state.members.isLoading = true;
      state.members.error = null;
    });

    // Set global loading state
    get().setLoading('members', true);

    try {
      // TODO: Replace with actual API call
      const response = await mockFetchMembers(params);

      set(state => {
        state.members.members = response.data;
        state.members.totalMembers = response.pagination.total;
        state.members.pagination = response.pagination;
        state.members.isLoading = false;
      });
    } catch (error) {
      set(state => {
        state.members.isLoading = false;
        state.members.error =
          error instanceof Error ? error.message : 'Failed to fetch members';
      });

      get().addNotification({
        type: 'error',
        title: 'Error Loading Members',
        message:
          error instanceof Error ? error.message : 'Failed to fetch members',
        duration: 5000,
      });
    } finally {
      get().setLoading('members', false);
    }
  },

  addMember: async (memberData: CreateMemberDTO) => {
    set(state => {
      state.members.isLoading = true;
      state.members.error = null;
    });

    try {
      // TODO: Replace with actual API call
      const newMember = await mockAddMember(memberData);

      set(state => {
        state.members.members.push(newMember);
        state.members.totalMembers += 1;
        state.members.isLoading = false;
      });

      // Close add member modal
      get().closeModal('addMember');

      get().addNotification({
        type: 'success',
        title: 'Member Added',
        message: `${memberData.firstName} ${memberData.lastName} has been added successfully`,
        duration: 3000,
      });
    } catch (error) {
      set(state => {
        state.members.isLoading = false;
        state.members.error =
          error instanceof Error ? error.message : 'Failed to add member';
      });

      get().addNotification({
        type: 'error',
        title: 'Error Adding Member',
        message:
          error instanceof Error ? error.message : 'Failed to add member',
        duration: 5000,
      });
    }
  },

  updateMember: async (id: string, updates: UpdateMemberDTO) => {
    set(state => {
      state.members.isLoading = true;
      state.members.error = null;
    });

    try {
      // TODO: Replace with actual API call
      const updatedMember = await mockUpdateMember(id, updates);

      set(state => {
        const index = state.members.members.findIndex(m => m.id === id);
        if (index !== -1) {
          state.members.members[index] = updatedMember;
        }

        // Update current member if it's the one being updated
        if (state.members.currentMember?.id === id) {
          state.members.currentMember = updatedMember;
        }

        state.members.isLoading = false;
      });

      // Close edit member modal
      get().closeModal('editMember');

      get().addNotification({
        type: 'success',
        title: 'Member Updated',
        message: `${updatedMember.firstName} ${updatedMember.lastName} has been updated successfully`,
        duration: 3000,
      });
    } catch (error) {
      set(state => {
        state.members.isLoading = false;
        state.members.error =
          error instanceof Error ? error.message : 'Failed to update member';
      });

      get().addNotification({
        type: 'error',
        title: 'Error Updating Member',
        message:
          error instanceof Error ? error.message : 'Failed to update member',
        duration: 5000,
      });
    }
  },

  deleteMember: async (id: string) => {
    const memberToDelete = get().members.members.find(m => m.id === id);

    set(state => {
      state.members.isLoading = true;
      state.members.error = null;
    });

    try {
      // TODO: Replace with actual API call
      await mockDeleteMember(id);

      set(state => {
        state.members.members = state.members.members.filter(m => m.id !== id);
        state.members.totalMembers -= 1;

        // Clear current member if it's the one being deleted
        if (state.members.currentMember?.id === id) {
          state.members.currentMember = null;
        }

        state.members.isLoading = false;
      });

      // Close delete member modal
      get().closeModal('deleteMember');

      get().addNotification({
        type: 'success',
        title: 'Member Deleted',
        message: memberToDelete
          ? `${memberToDelete.firstName} ${memberToDelete.lastName} has been deleted`
          : 'Member has been deleted successfully',
        duration: 3000,
      });
    } catch (error) {
      set(state => {
        state.members.isLoading = false;
        state.members.error =
          error instanceof Error ? error.message : 'Failed to delete member';
      });

      get().addNotification({
        type: 'error',
        title: 'Error Deleting Member',
        message:
          error instanceof Error ? error.message : 'Failed to delete member',
        duration: 5000,
      });
    }
  },

  setCurrentMember: (member: Member | null) => {
    set(state => {
      state.members.currentMember = member;
    });
  },

  setFilters: (filters: Partial<MembersState['filters']>) => {
    set(state => {
      state.members.filters = { ...state.members.filters, ...filters };
      // Reset pagination when filters change
      state.members.pagination.page = 1;
    });

    // Refetch members with new filters
    get().fetchMembers({
      page: 1,
      limit: get().members.pagination.limit,
      search: get().members.filters.search,
      filters: {
        status:
          get().members.filters.status !== 'all'
            ? get().members.filters.status
            : undefined,
        church:
          get().members.filters.church !== 'all'
            ? get().members.filters.church
            : undefined,
      },
    });
  },

  setPagination: (pagination: Partial<MembersState['pagination']>) => {
    set(state => {
      state.members.pagination = { ...state.members.pagination, ...pagination };
    });

    // Refetch members with new pagination
    const currentFilters = get().members.filters;
    get().fetchMembers({
      page: get().members.pagination.page,
      limit: get().members.pagination.limit,
      search: currentFilters.search,
      filters: {
        status:
          currentFilters.status !== 'all' ? currentFilters.status : undefined,
        church:
          currentFilters.church !== 'all' ? currentFilters.church : undefined,
      },
    });
  },

  clearError: () => {
    set(state => {
      state.members.error = null;
    });
  },
});

// Mock API functions (to be replaced with actual API calls)
async function mockFetchMembers(params?: QueryParams) {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));

  // Mock data
  const mockMembers: Member[] = [
    {
      id: '1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '(555) 123-4567',
      status: 'active',
      churchId: '1',
      joinDate: '2023-01-15',
      birthDate: '1985-06-20',
      address: {
        street: '123 Main St',
        city: 'Anytown',
        state: 'CA',
        zipCode: '12345',
      },
      createdAt: '2023-01-15T00:00:00Z',
      updatedAt: '2023-01-15T00:00:00Z',
    },
    {
      id: '2',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane.smith@example.com',
      phone: '(555) 987-6543',
      status: 'active',
      churchId: '1',
      joinDate: '2023-02-10',
      birthDate: '1990-03-15',
      address: {
        street: '456 Oak Ave',
        city: 'Anytown',
        state: 'CA',
        zipCode: '12345',
      },
      createdAt: '2023-02-10T00:00:00Z',
      updatedAt: '2023-02-10T00:00:00Z',
    },
  ];

  // Apply search filter
  let filteredMembers = mockMembers;
  if (params?.search) {
    const searchTerm = params.search.toLowerCase();
    filteredMembers = mockMembers.filter(
      member =>
        member.firstName.toLowerCase().includes(searchTerm) ||
        member.lastName.toLowerCase().includes(searchTerm) ||
        member.email.toLowerCase().includes(searchTerm)
    );
  }

  return {
    data: filteredMembers,
    pagination: {
      page: params?.page || 1,
      limit: params?.limit || 20,
      total: filteredMembers.length,
      totalPages: Math.ceil(filteredMembers.length / (params?.limit || 20)),
    },
  };
}

async function mockAddMember(memberData: CreateMemberDTO): Promise<Member> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  const newMember: Member = {
    id: `member-${Date.now()}`,
    ...memberData,
    status: 'active',
    joinDate: new Date().toISOString().split('T')[0],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return newMember;
}

async function mockUpdateMember(
  id: string,
  updates: UpdateMemberDTO
): Promise<Member> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Get current member (in real app, this would come from API)
  const currentMember = {
    id,
    firstName: 'John',
    lastName: 'Doe',
    email: 'john.doe@example.com',
    phone: '(555) 123-4567',
    status: 'active' as const,
    churchId: '1',
    joinDate: '2023-01-15',
    createdAt: '2023-01-15T00:00:00Z',
    updatedAt: new Date().toISOString(),
  };

  return { ...currentMember, ...updates };
}

async function mockDeleteMember(id: string): Promise<void> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // In real implementation, this would make an API call
  console.log(`Deleting member with ID: ${id}`);
}
