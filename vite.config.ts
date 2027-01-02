import { execSync } from 'node:child_process';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function normalizeVersion(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return 'v1.1.0';
  if (/^\d+\.\d+\.\d+/.test(trimmed)) return `v${trimmed}`;
  return trimmed;
}

function resolveAppVersion(): string {
  const fromEnv = process.env.VITE_APP_VERSION?.trim();
  if (fromEnv) return normalizeVersion(fromEnv);
  try {
    const tag = execSync('git describe --tags --abbrev=0', {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (tag) return normalizeVersion(tag);
  } catch {
    // ignore when git metadata is unavailable
  }
  return 'v1.1.0';
}

const appVersion = resolveAppVersion();

function emitVersionJson(): Plugin {
  return {
    name: 'emit-version-json',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify(
          { version: appVersion, builtAt: new Date().toISOString() },
          null,
          2,
        ),
      });
    },
  };
}

export default defineConfig({
  base: './',
  define: {
    __APP_VERSION__: JSON.stringify(appVersion),
  },
  plugins: [react(), tailwindcss(), emitVersionJson()],
  server: {
    port: 5173,
  },
});
