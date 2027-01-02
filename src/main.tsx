import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

const isPortable = Boolean(document.querySelector('meta[name="pinyin-portable"][content="1"]'));
if (isPortable) {
  // Clean up any leftover Service Worker / Cache Storage on localhost so the browser
  // never serves a stale build (e.g. v1.1.0) when opening a newer portable release.
  (async () => {
    let unregisteredAny = false;
    if ('serviceWorker' in navigator) {
      try {
        const regs = await navigator.serviceWorker.getRegistrations();
        for (const reg of regs) {
          try {
            const ok = await reg.unregister();
            if (ok) unregisteredAny = true;
          } catch {
            // ignore
          }
        }
      } catch {
        // ignore
      }
    }
    if ('caches' in window) {
      try {
        const keys = await window.caches.keys();
        await Promise.all(
          keys.filter((k) => k.startsWith('pinyin-studio-')).map((k) => window.caches.delete(k)),
        );
      } catch {
        // ignore
      }
    }
    if (unregisteredAny) {
      try {
        if (window.sessionStorage.getItem('pinyin_sw_cleaned') !== '1') {
          window.sessionStorage.setItem('pinyin_sw_cleaned', '1');
          window.location.reload();
        }
      } catch {
        // ignore storage errors
      }
    }
  })();
} else if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Offline cache unavailable in restricted contexts
    });
  });
}
