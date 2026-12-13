import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Clear any legacy workbox precaches and keep service worker updated
if ('serviceWorker' in navigator) {
  if ('caches' in window) {
    caches.keys().then((keys) => {
      keys.forEach((k) => {
        if (k.startsWith('workbox-')) {
          caches.delete(k);
        }
      });
    });
  }

  let refreshing = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!refreshing) {
      refreshing = true;
      window.location.reload();
    }
  });

  window.addEventListener('load', () => {
    const safeUpdate = (reg: ServiceWorkerRegistration) => {
      if (navigator.onLine === false) return;
      reg.update().catch(() => {
        // Ignore transient network or dev-server restart fetch errors
      });
    };

    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        setInterval(() => {
          safeUpdate(reg);
        }, 5 * 60 * 1000);

        window.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            safeUpdate(reg);
          }
        });
      })
      .catch(() => {
        // Ignore service worker registration errors
      });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
