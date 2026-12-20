import { StrictMode, Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App';
import { isNative, setupBackButton } from './platform/native';
import { initHistory } from './platform/navigation';
import './styles/global.css';

initHistory();
setupBackButton();

// The service worker is for the installable web app only; inside Capacitor the
// files already ship with the APK.
if (!isNative) registerSW({ immediate: true });

// Dev-only animal gallery (`?gallery`). The DEV check wraps the import itself,
// so production builds drop the gallery code entirely.
const AnimalGallery = import.meta.env.DEV ? lazy(() => import('./dev/AnimalGallery')) : null;
const showGallery = AnimalGallery && new URLSearchParams(location.search).has('gallery');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {AnimalGallery && showGallery ? (
      <Suspense>
        <AnimalGallery />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);
