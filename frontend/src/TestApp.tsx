import React from 'react';

export default function TestApp() {
  const [backendStatus, setBackendStatus] = React.useState('Testing...');

  React.useEffect(() => {
    // Test backend connectivity
    fetch('http://localhost:8000/health')
      .then(response => response.json())
      .then(data => {
        setBackendStatus(`✅ Connected - ${data.service} v${data.version}`);
      })
      .catch(error => {
        setBackendStatus(`❌ Connection failed: ${error.message}`);
      });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">
            🎉 MemberHub Frontend Working!
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-green-800">
                ✅ Frontend Status
              </h3>
              <p className="text-green-700">React + TypeScript + Vite</p>
              <p className="text-sm text-green-600">Port: 3001</p>
              <p className="text-sm text-green-600">
                Time: {new Date().toLocaleTimeString()}
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-blue-800">
                🔗 Backend Status
              </h3>
              <p className="text-blue-700">{backendStatus}</p>
              <p className="text-sm text-blue-600">Port: 8000</p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-4">🧪 Component Test</h2>
              <div className="flex space-x-4">
                <button
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                  onClick={() => alert('Button clicked! React is working!')}
                >
                  Test React Event
                </button>
                <button
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
                  onClick={() =>
                    window.open('http://localhost:8000/docs', '_blank')
                  }
                >
                  Open API Docs
                </button>
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-semibold mb-4">
                🔗 Navigation Links
              </h2>
              <div className="space-y-2">
                <button
                  onClick={() => alert('Login page would load here')}
                  className="block text-blue-600 hover:underline text-lg bg-transparent border-none p-0 cursor-pointer"
                >
                  → Login Page (Test)
                </button>
                <button
                  onClick={() => alert('Register page would load here')}
                  className="block text-blue-600 hover:underline text-lg bg-transparent border-none p-0 cursor-pointer"
                >
                  → Register Page (Test)
                </button>
                <button
                  onClick={() => alert('Dashboard would load here')}
                  className="block text-blue-600 hover:underline text-lg bg-transparent border-none p-0 cursor-pointer"
                >
                  → Dashboard (Test)
                </button>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-yellow-800">
                🚀 Next Steps
              </h3>
              <p className="text-yellow-700">
                Once this test page displays correctly, we&apos;ll gradually
                enable the full routing system.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
