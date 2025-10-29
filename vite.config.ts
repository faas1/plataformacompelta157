import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import tsconfigPaths from 'vite-tsconfig-paths';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  define: {
    'import.meta.env.REACT_APP_SUPABASE_URL': JSON.stringify(process.env.REACT_APP_SUPABASE_URL || ''),
    'import.meta.env.REACT_APP_SUPABASE_ANON_KEY': JSON.stringify(process.env.REACT_APP_SUPABASE_ANON_KEY || ''),
  },
  server: {
    host: "0.0.0.0",
    port: parseInt(process.env.PORT || '5000', 10),
    strictPort: false,
    allowedHosts: true,
    hmr: process.env.REPLIT_DEV_DOMAIN ? {
      protocol: 'wss',
      host: process.env.REPLIT_DEV_DOMAIN,
      clientPort: 443,
    } : true,
  },
  build: {
    // Otimizações de build para performance
    target: 'esnext',
    minify: 'esbuild',
    sourcemap: mode === 'development',
    rollupOptions: {
      output: {
        // Code splitting para melhor cache
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'ui-vendor': ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu', '@radix-ui/react-select'],
          // Removido platform chunks - React.lazy() já faz o code splitting automaticamente
        },
      },
    },
    // Chunk size warnings
    chunkSizeWarningLimit: 1000,
  },
  optimizeDeps: {
    force: false,
    include: [
      'react',
      'react-dom',
      'react-router-dom',
    ],
    entries: [
      'index.html',
      'public/test-calendar.html',
    ],
  },
  plugins: [tsconfigPaths(), react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: [
      // New modular structure aliases for formulario
      { find: '@formulario/frontend', replacement: path.resolve(__dirname, './src/modules/formulario/frontend') },
      { find: '@formulario/whatsapp', replacement: path.resolve(__dirname, './src/modules/formulario/whatsapp') },
      { find: '@formulario/shared', replacement: path.resolve(__dirname, './src/modules/formulario/shared') },
      // Compatibility aliases - point old paths to new structure
      { find: '@form', replacement: path.resolve(__dirname, './src/modules/formulario/frontend') },
      { find: '@whatsapp', replacement: path.resolve(__dirname, './src/modules/formulario/whatsapp') },
      { find: '@shared', replacement: path.resolve(__dirname, './src/modules/formulario/shared') },
      { find: '@assets', replacement: path.resolve(__dirname, './attached_assets') },
      // Fallback @ alias for main app (less specific, comes last)
      { find: '@/', replacement: path.resolve(__dirname, './src/') },
      { find: '@', replacement: path.resolve(__dirname, './src') },
    ],
  },
}));
