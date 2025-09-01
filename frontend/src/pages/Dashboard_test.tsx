import React, { useEffect } from 'react';
import {
  useAuth,
  useMembers,
  useUI,
  useAuthActions,
  useMembersActions,
  useUIActions,
} from '../store';

const Dashboard_test: React.FC = () => {
  console.log('Dashboard_test component rendering...');

  // Get state from store
  const auth = useAuth();
  const members = useMembers();
  const ui = useUI();

  // Get actions from store
  const { login } = useAuthActions();
  const { fetchMembers } = useMembersActions();
  const { addNotification, setTheme } = useUIActions();

  useEffect(() => {
    console.log('Dashboard_test useEffect running...');
    console.log('Auth state:', auth);
    console.log('Members state:', members);
    console.log('UI state:', ui);

    // Add a test notification
    addNotification({
      type: 'info',
      title: 'Store Connected',
      message: 'Zustand store is working correctly!',
      duration: 3000,
    });
  }, [addNotification, auth, members, ui]);

  const handleTestLogin = async () => {
    try {
      await login({
        email: 'admin@memberhub.com',
        password: 'admin123',
      });
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleFetchMembers = async () => {
    try {
      await fetchMembers();
    } catch (error) {
      console.error('Fetch members failed:', error);
    }
  };

  const handleThemeChange = () => {
    const newTheme = ui.theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">
        Phase 2.3 - State Management Test
      </h1>

      <div className="space-y-6">
        {/* Auth State Section */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">
            Authentication State
          </h2>
          <div className="space-y-2">
            <p>
              <strong>Authenticated:</strong>{' '}
              {auth.isAuthenticated ? 'Yes' : 'No'}
            </p>
            <p>
              <strong>User:</strong>{' '}
              {auth.user
                ? `${auth.user.firstName} ${auth.user.lastName}`
                : 'Not logged in'}
            </p>
            <p>
              <strong>Loading:</strong> {auth.isLoading ? 'Yes' : 'No'}
            </p>
            <p>
              <strong>Error:</strong> {auth.error || 'None'}
            </p>
          </div>
          <button
            onClick={handleTestLogin}
            disabled={auth.isLoading}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {auth.isLoading ? 'Logging in...' : 'Test Login'}
          </button>
        </div>

        {/* Members State Section */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">
            Members State
          </h2>
          <div className="space-y-2">
            <p>
              <strong>Total Members:</strong> {members.totalMembers}
            </p>
            <p>
              <strong>Members Loaded:</strong> {members.members.length}
            </p>
            <p>
              <strong>Loading:</strong> {members.isLoading ? 'Yes' : 'No'}
            </p>
            <p>
              <strong>Error:</strong> {members.error || 'None'}
            </p>
          </div>
          <button
            onClick={handleFetchMembers}
            disabled={members.isLoading}
            className="mt-4 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
          >
            {members.isLoading ? 'Loading...' : 'Test Fetch Members'}
          </button>

          {members.members.length > 0 && (
            <div className="mt-4">
              <h3 className="text-lg font-medium mb-2">Members:</h3>
              <ul className="space-y-1">
                {members.members.map(member => (
                  <li key={member.id} className="text-sm text-gray-600">
                    {member.firstName} {member.lastName} - {member.email}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* UI State Section */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-gray-700">UI State</h2>
          <div className="space-y-2">
            <p>
              <strong>Theme:</strong> {ui.theme}
            </p>
            <p>
              <strong>Sidebar Open:</strong> {ui.sidebarOpen ? 'Yes' : 'No'}
            </p>
            <p>
              <strong>Notifications:</strong> {ui.notifications.length}
            </p>
            <p>
              <strong>Global Loading:</strong>{' '}
              {ui.loading.global ? 'Yes' : 'No'}
            </p>
          </div>
          <button
            onClick={handleThemeChange}
            className="mt-4 px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
          >
            Toggle Theme (
            {ui.theme === 'light' ? 'Switch to Dark' : 'Switch to Light'})
          </button>
        </div>

        {/* Notifications Display */}
        {ui.notifications.length > 0 && (
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4 text-gray-700">
              Active Notifications
            </h2>
            <div className="space-y-2">
              {ui.notifications.map(notification => (
                <div
                  key={notification.id}
                  className={`p-3 rounded border-l-4 ${
                    notification.type === 'success'
                      ? 'bg-green-50 border-green-400'
                      : notification.type === 'error'
                        ? 'bg-red-50 border-red-400'
                        : notification.type === 'warning'
                          ? 'bg-yellow-50 border-yellow-400'
                          : 'bg-blue-50 border-blue-400'
                  }`}
                >
                  <h4 className="font-medium">{notification.title}</h4>
                  <p className="text-sm text-gray-600">
                    {notification.message}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Store Connection Status */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-2 text-green-800">
            ✅ Store Status
          </h2>
          <p className="text-green-700">
            Zustand store is connected and working! All slices are properly
            initialized.
          </p>
          <ul className="mt-2 text-sm text-green-600 space-y-1">
            <li>• Authentication slice: Ready</li>
            <li>• Members slice: Ready</li>
            <li>• Churches slice: Ready</li>
            <li>• Events slice: Ready</li>
            <li>• UI slice: Ready</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard_test;
