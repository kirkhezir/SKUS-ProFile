#!/usr/bin/env node
import { createServer } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

async function startServer() {
  try {
    console.log('🎨 Starting MemberHub Frontend Server...');

    const server = await createServer({
      plugins: [
        react({
          // Disable Fast Refresh to avoid conflicts
          fastRefresh: false,
        }),
      ],
      server: {
        port: 3001,
        host: '0.0.0.0',
        strictPort: false,
        open: false,
        cors: true,
        hmr: false, // Disable HMR to avoid issues
        proxy: {
          '/api': {
            target: 'http://localhost:8000',
            changeOrigin: true,
            secure: false,
          },
        },
      },
      resolve: {
        alias: {
          '@': path.resolve(process.cwd(), './src'),
        },
      },
      optimizeDeps: {
        force: true, // Force re-optimization
      },
    });

    await server.listen();

    console.log('✅ Frontend server started successfully!');
    console.log('🌐 Local:   http://localhost:3001/');
    console.log('🌐 Network: http://0.0.0.0:3001/');
    console.log('Press Ctrl+C to stop the server');

    // Keep the process alive
    const cleanup = () => {
      console.log('📴 Shutting down server...');
      server.close();
      process.exit(0);
    };

    process.on('SIGTERM', cleanup);
    process.on('SIGINT', cleanup);
  } catch (error) {
    console.error('❌ Error starting server:', error);
    process.exit(1);
  }
}

startServer();
