import type { StateCreator } from 'zustand';
import type {
  RootStore,
  ChurchesState,
  ChurchesActions,
  Church,
  CreateChurchDTO,
  UpdateChurchDTO,
} from '../types';

// Churches slice type combining state and actions
export interface ChurchesSlice extends ChurchesState, ChurchesActions {}

// Create churches slice
export const createChurchesSlice: StateCreator<
  RootStore,
  [['zustand/immer', never]],
  [],
  ChurchesSlice
> = (set, get) => ({
  // Initial state
  churches: [],
  currentChurch: null,
  isLoading: false,
  error: null,

  // Actions
  fetchChurches: async () => {
    set(state => {
      state.churches.isLoading = true;
      state.churches.error = null;
    });

    // Set global loading state
    get().setLoading('churches', true);

    try {
      // TODO: Replace with actual API call
      const churches = await mockFetchChurches();

      set(state => {
        state.churches.churches = churches;
        state.churches.isLoading = false;
      });
    } catch (error) {
      set(state => {
        state.churches.isLoading = false;
        state.churches.error =
          error instanceof Error ? error.message : 'Failed to fetch churches';
      });

      get().addNotification({
        type: 'error',
        title: 'Error Loading Churches',
        message:
          error instanceof Error ? error.message : 'Failed to fetch churches',
        duration: 5000,
      });
    } finally {
      get().setLoading('churches', false);
    }
  },

  addChurch: async (churchData: CreateChurchDTO) => {
    set(state => {
      state.churches.isLoading = true;
      state.churches.error = null;
    });

    try {
      // TODO: Replace with actual API call
      const newChurch = await mockAddChurch(churchData);

      set(state => {
        state.churches.churches.push(newChurch);
        state.churches.isLoading = false;
      });

      // Close add church modal
      get().closeModal('addChurch');

      get().addNotification({
        type: 'success',
        title: 'Church Added',
        message: `${churchData.name} has been added successfully`,
        duration: 3000,
      });
    } catch (error) {
      set(state => {
        state.churches.isLoading = false;
        state.churches.error =
          error instanceof Error ? error.message : 'Failed to add church';
      });

      get().addNotification({
        type: 'error',
        title: 'Error Adding Church',
        message:
          error instanceof Error ? error.message : 'Failed to add church',
        duration: 5000,
      });
    }
  },

  updateChurch: async (id: string, updates: UpdateChurchDTO) => {
    set(state => {
      state.churches.isLoading = true;
      state.churches.error = null;
    });

    try {
      // TODO: Replace with actual API call
      const updatedChurch = await mockUpdateChurch(id, updates);

      set(state => {
        const index = state.churches.churches.findIndex(c => c.id === id);
        if (index !== -1) {
          state.churches.churches[index] = updatedChurch;
        }

        // Update current church if it's the one being updated
        if (state.churches.currentChurch?.id === id) {
          state.churches.currentChurch = updatedChurch;
        }

        state.churches.isLoading = false;
      });

      // Close edit church modal
      get().closeModal('editChurch');

      get().addNotification({
        type: 'success',
        title: 'Church Updated',
        message: `${updatedChurch.name} has been updated successfully`,
        duration: 3000,
      });
    } catch (error) {
      set(state => {
        state.churches.isLoading = false;
        state.churches.error =
          error instanceof Error ? error.message : 'Failed to update church';
      });

      get().addNotification({
        type: 'error',
        title: 'Error Updating Church',
        message:
          error instanceof Error ? error.message : 'Failed to update church',
        duration: 5000,
      });
    }
  },

  deleteChurch: async (id: string) => {
    const churchToDelete = get().churches.churches.find(c => c.id === id);

    set(state => {
      state.churches.isLoading = true;
      state.churches.error = null;
    });

    try {
      // TODO: Replace with actual API call
      await mockDeleteChurch(id);

      set(state => {
        state.churches.churches = state.churches.churches.filter(
          c => c.id !== id
        );

        // Clear current church if it's the one being deleted
        if (state.churches.currentChurch?.id === id) {
          state.churches.currentChurch = null;
        }

        state.churches.isLoading = false;
      });

      get().addNotification({
        type: 'success',
        title: 'Church Deleted',
        message: churchToDelete
          ? `${churchToDelete.name} has been deleted`
          : 'Church has been deleted successfully',
        duration: 3000,
      });
    } catch (error) {
      set(state => {
        state.churches.isLoading = false;
        state.churches.error =
          error instanceof Error ? error.message : 'Failed to delete church';
      });

      get().addNotification({
        type: 'error',
        title: 'Error Deleting Church',
        message:
          error instanceof Error ? error.message : 'Failed to delete church',
        duration: 5000,
      });
    }
  },

  setCurrentChurch: (church: Church | null) => {
    set(state => {
      state.churches.currentChurch = church;
    });
  },

  clearError: () => {
    set(state => {
      state.churches.error = null;
    });
  },
});

// Mock API functions (to be replaced with actual API calls)
async function mockFetchChurches(): Promise<Church[]> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 600));

  return [
    {
      id: '1',
      name: 'Grace Community Church',
      address: {
        street: '789 Church St',
        city: 'Anytown',
        state: 'CA',
        zipCode: '12345',
      },
      phone: '(555) 234-5678',
      email: 'info@gracecommunitychurch.org',
      website: 'https://gracecommunitychurch.org',
      pastor: 'Pastor Johnson',
      memberCount: 250,
      established: '1985',
      description:
        'A welcoming community focused on faith, fellowship, and service.',
      createdAt: '2023-01-01T00:00:00Z',
      updatedAt: '2023-01-01T00:00:00Z',
    },
    {
      id: '2',
      name: 'Faith Baptist Church',
      address: {
        street: '456 Faith Ave',
        city: 'Anytown',
        state: 'CA',
        zipCode: '12345',
      },
      phone: '(555) 345-6789',
      email: 'contact@faithbaptist.org',
      pastor: 'Pastor Williams',
      memberCount: 150,
      established: '1992',
      description: 'Building strong foundations in faith and community.',
      createdAt: '2023-01-01T00:00:00Z',
      updatedAt: '2023-01-01T00:00:00Z',
    },
  ];
}

async function mockAddChurch(churchData: CreateChurchDTO): Promise<Church> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  const newChurch: Church = {
    id: `church-${Date.now()}`,
    ...churchData,
    memberCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  return newChurch;
}

async function mockUpdateChurch(
  id: string,
  updates: UpdateChurchDTO
): Promise<Church> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // Get current church (in real app, this would come from API)
  const currentChurch = {
    id,
    name: 'Grace Community Church',
    address: {
      street: '789 Church St',
      city: 'Anytown',
      state: 'CA',
      zipCode: '12345',
    },
    memberCount: 250,
    createdAt: '2023-01-01T00:00:00Z',
    updatedAt: new Date().toISOString(),
  };

  return { ...currentChurch, ...updates };
}

async function mockDeleteChurch(id: string): Promise<void> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // In real implementation, this would make an API call
  console.log(`Deleting church with ID: ${id}`);
}
