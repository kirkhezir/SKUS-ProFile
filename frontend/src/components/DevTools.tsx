import React, { useState } from 'react';
import { useStore, resetStore, getStoreSnapshot } from '../store';

/**
 * Developer tools component for debugging and monitoring the Zustand store
 * Only visible in development mode
 */
const DevTools: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<
    'state' | 'actions' | 'persistence'
  >('state');
  const store = useStore();

  // Only show in development
  if (import.meta.env.PROD) return null;

  const handleResetStore = () => {
    if (
      window.confirm(
        'Are you sure you want to reset the entire store? This will clear all data.'
      )
    ) {
      resetStore();
    }
  };

  const handleExportStore = () => {
    const snapshot = getStoreSnapshot();
    const dataStr = JSON.stringify(snapshot, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'store-snapshot.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearPersistence = () => {
    if (window.confirm('Clear persisted store data from localStorage?')) {
      localStorage.removeItem('memberhub-store');
      window.location.reload();
    }
  };

  const testActions = {
    addTestNotification: () => {
      store.addNotification({
        type: 'info',
        title: 'Test Notification',
        message: 'This is a test notification from DevTools',
        duration: 3000,
      });
    },
    toggleTheme: () => {
      const newTheme = store.ui.theme === 'light' ? 'dark' : 'light';
      store.setTheme(newTheme);
    },
    loadTestMembers: async () => {
      await store.fetchMembers();
    },
    simulateError: () => {
      store.addNotification({
        type: 'error',
        title: 'Test Error',
        message: 'This is a simulated error notification',
        duration: 5000,
      });
    },
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 left-4 bg-purple-600 text-white p-3 rounded-full shadow-lg hover:bg-purple-700 transition-colors z-50"
        title="Open Developer Tools"
      >
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
          <path
            fillRule="evenodd"
            d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 bg-white border border-gray-300 rounded-lg shadow-xl z-50 w-96 max-h-96 overflow-hidden">
      <div className="bg-purple-600 text-white p-3 flex justify-between items-center">
        <h3 className="font-semibold">Zustand DevTools</h3>
        <button
          onClick={() => setIsOpen(false)}
          className="text-white hover:text-gray-200"
          title="Close Developer Tools"
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>

      <div className="border-b border-gray-200">
        <nav className="flex">
          {['state', 'actions', 'persistence'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as typeof activeTab)}
              className={`px-4 py-2 text-sm font-medium ${
                activeTab === tab
                  ? 'text-purple-600 border-b-2 border-purple-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
      </div>

      <div className="p-4 max-h-64 overflow-y-auto">
        {activeTab === 'state' && (
          <div className="space-y-3">
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">
                Current State
              </h4>
              <div className="text-xs bg-gray-100 p-2 rounded overflow-x-auto">
                <div>
                  <strong>Auth:</strong>{' '}
                  {store.auth.isAuthenticated
                    ? '✅ Logged in'
                    : '❌ Not logged in'}
                </div>
                <div>
                  <strong>Members:</strong> {store.members.members.length}{' '}
                  loaded
                </div>
                <div>
                  <strong>Theme:</strong> {store.ui.theme}
                </div>
                <div>
                  <strong>Notifications:</strong>{' '}
                  {store.ui.notifications.length}
                </div>
                <div>
                  <strong>Loading:</strong>{' '}
                  {Object.entries(store.ui.loading)
                    .filter(([, v]) => v)
                    .map(([k]) => k)
                    .join(', ') || 'None'}
                </div>
              </div>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={handleExportStore}
                className="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
              >
                Export State
              </button>
              <button
                onClick={handleResetStore}
                className="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
              >
                Reset Store
              </button>
            </div>
          </div>
        )}

        {activeTab === 'actions' && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">
              Test Actions
            </h4>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={testActions.addTestNotification}
                className="text-xs bg-green-500 text-white px-2 py-1 rounded hover:bg-green-600"
              >
                Test Notification
              </button>
              <button
                onClick={testActions.toggleTheme}
                className="text-xs bg-indigo-500 text-white px-2 py-1 rounded hover:bg-indigo-600"
              >
                Toggle Theme
              </button>
              <button
                onClick={testActions.loadTestMembers}
                className="text-xs bg-yellow-500 text-white px-2 py-1 rounded hover:bg-yellow-600"
              >
                Load Members
              </button>
              <button
                onClick={testActions.simulateError}
                className="text-xs bg-red-500 text-white px-2 py-1 rounded hover:bg-red-600"
              >
                Simulate Error
              </button>
            </div>
          </div>
        )}

        {activeTab === 'persistence' && (
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">
              Persistence
            </h4>
            <div className="text-xs bg-gray-100 p-2 rounded">
              <div>
                <strong>Persisted:</strong>{' '}
                {localStorage.getItem('memberhub-store') ? '✅ Yes' : '❌ No'}
              </div>
              <div>
                <strong>Size:</strong>{' '}
                {localStorage.getItem('memberhub-store')?.length || 0}{' '}
                characters
              </div>
            </div>

            <button
              onClick={handleClearPersistence}
              className="text-xs bg-orange-500 text-white px-2 py-1 rounded hover:bg-orange-600"
            >
              Clear Persistence
            </button>

            <div className="text-xs text-gray-600">
              <p>
                <strong>What&apos;s persisted:</strong>
              </p>
              <ul className="list-disc list-inside ml-2">
                <li>Auth token & user data</li>
                <li>UI theme & sidebar state</li>
                <li>Member filters & pagination</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DevTools;
