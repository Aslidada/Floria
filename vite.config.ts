import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {lookupWildAnimal, sanitizeAnimalQuery} from './src/utils/wildAnimalLookup';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Stateless local dev endpoint mirroring Vercel's /api/animals/lookup
      {
        name: 'wild-animal-lookup-dev-api',
        configureServer(server) {
          server.middlewares.use('/api/animals/lookup', async (req, res) => {
            if (req.method && req.method !== 'GET') {
              res.statusCode = 405;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({status: 'error', query: '', message: 'Method not allowed.'}));
              return;
            }
            const parsedUrl = new URL(req.url ?? '', 'http://localhost');
            const rawQ = parsedUrl.searchParams.get('q') ?? '';
            const cleaned = sanitizeAnimalQuery(rawQ);
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.setHeader('X-Content-Type-Options', 'nosniff');
            if (!cleaned) {
              res.statusCode = 400;
              res.end(
                JSON.stringify({
                  status: 'error',
                  query: rawQ,
                  message: 'Please provide at least 2 letters of an animal name.',
                }),
              );
              return;
            }
            const result = await lookupWildAnimal(cleaned);
            res.statusCode = 200;
            res.setHeader(
              'Cache-Control',
              result.status === 'found' ? 'public, max-age=3600' : 'no-store',
            );
            res.end(JSON.stringify(result));
          });
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/react-router') ||
              id.includes('node_modules/scheduler/')
            ) {
              return 'react-vendor';
            }
          },
        },
      },
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
