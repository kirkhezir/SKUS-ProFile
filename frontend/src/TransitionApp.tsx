import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import TestApp from './TestApp';

// Simple Dashboard component for testing
function SimpleDashboard() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-6">
            🏠 Dashboard (Simple)
          </h1>

          <div className="mb-6">
            <nav className="flex space-x-4">
              <Link
                to="/test"
                className="text-blue-600 hover:underline font-medium"
              >
                ← Back to Test
              </Link>
              <Link
                to="/"
                className="text-blue-600 hover:underline font-medium"
              >
                Dashboard
              </Link>
            </nav>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-green-800">
                ✅ Routing Status
              </h3>
              <p className="text-green-700">React Router working!</p>
              <p className="text-sm text-green-600">
                Current route: {useLocation().pathname}
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-blue-800">
                🚀 Next Step
              </h3>
              <p className="text-blue-700">Enable full app with providers</p>
              <p className="text-sm text-blue-600">All systems ready</p>
            </div>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-yellow-800">
              🎯 Progress
            </h3>
            <ul className="text-yellow-700 space-y-1">
              <li>✅ React components working</li>
              <li>✅ Backend connectivity verified</li>
              <li>✅ Basic routing implemented</li>
              <li>🔄 Ready for full app restoration</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TransitionApp() {
  console.log('🔄 TransitionApp rendering...');

  return (
    <Routes>
      <Route path="/test" element={<TestApp />} />
      <Route path="/" element={<SimpleDashboard />} />
      <Route path="*" element={<SimpleDashboard />} />
    </Routes>
  );
}
