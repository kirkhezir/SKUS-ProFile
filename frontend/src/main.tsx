import React from 'react';
import ReactDOM from 'react-dom/client';
// import App from './App';
import TestApp from './TestApp'; // Temporary test component
import './index.css';
// import { BrowserRouter } from 'react-router-dom';

// Add debug information
console.log('🚀 Frontend starting...');
console.log('Backend URL:', 'http://localhost:8000');
console.log('Current URL:', window.location.href);
console.log('Time:', new Date().toLocaleTimeString());

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element not found');

// Add immediate feedback
const loadingDiv = document.createElement('div');
loadingDiv.style.padding = '20px';
loadingDiv.style.background = '#e6ffe6';
loadingDiv.style.border = '1px solid #00aa00';
loadingDiv.style.fontFamily = 'Arial, sans-serif';
loadingDiv.innerHTML =
  '<h1>🎉 Frontend Loaded!</h1><p>React is initializing...</p><p>Time: ' +
  new Date().toLocaleTimeString() +
  '</p>';
rootElement.appendChild(loadingDiv);

// Start React after a brief delay to show the loading message
setTimeout(() => {
  try {
    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <TestApp />
      </React.StrictMode>
    );
    console.log('✅ React rendering completed');
  } catch (error) {
    console.error('❌ React rendering failed:', error);
    rootElement.innerHTML =
      '<div style="padding: 20px; background: #ffe6e6; border: 1px solid #aa0000;"><h1>❌ React Error</h1><p>Error: ' +
      error +
      '</p><p>Check console for details.</p></div>';
  }
}, 500);
