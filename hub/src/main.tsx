import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles.css';

// #cast is the design review page for every game's characters; it loads its own chunk.
const CastGallery = lazy(() => import('./CastGallery').then((m) => ({ default: m.CastGallery })));
const page = location.hash === '#cast' ? <Suspense fallback={null}><CastGallery /></Suspense> : <App />;

createRoot(document.getElementById('root')!).render(<StrictMode>{page}</StrictMode>);
