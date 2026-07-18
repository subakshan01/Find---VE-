import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // Vite 8 (rolldown) requires manualChunks as a function
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react/') || id.includes('react-dom') || id.includes('scheduler')) {
              return 'vendor-react';
            }
            if (id.includes('react-router')) {
              return 'vendor-router';
            }
            if (id.includes('framer-motion')) {
              return 'vendor-framer';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-lucide';
            }
            if (id.includes('@supabase') || id.includes('supabase')) {
              return 'vendor-supabase';
            }
            if (id.includes('axios') || id.includes('zustand') || id.includes('react-hot-toast')) {
              return 'vendor-utils';
            }
            return 'vendor-core';
          }
        },
      },
    },
    chunkSizeWarningLimit: 400,
    minify: 'esbuild',
    sourcemap: false,
  },
  server: {
    warmup: {
      clientFiles: [
        './src/App.jsx',
        './src/pages/Home/index.jsx',
        './src/components/Navbar.jsx',
      ],
    },
  },
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-router-dom',
      'framer-motion',
      'lucide-react',
      'axios',
      'zustand',
      'react-hot-toast',
    ],
  },
});
