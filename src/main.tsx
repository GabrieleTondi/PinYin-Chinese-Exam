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
if ('serviceWorker' in navigator && import.meta.env.PROD && !isPortable) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Offline cache unavailable in restricted contexts
    });
  });
}
