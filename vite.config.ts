import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { designAi } from './server/designAi';

export default defineConfig({
  // designAi: the Design tab's AI link (dev server only; keeps the OpenRouter key server-side)
  plugins: [react(), designAi()],
  resolve: {
    alias: [{ find: /^monaco-editor$/, replacement: 'monaco-editor/esm/vs/editor/edcore.main.js' }],
  },
  build: { manifest: true },
  server: {
    host: '127.0.0.1',
    port: 8060,
    strictPort: true,
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem,key}', '**/.git/**', '**/config/**', '**/*.local'],
    },
  },
  optimizeDeps: {
    include: ['three', 'cannon-es', 'zod', 'lucide-react'],
  },
});
