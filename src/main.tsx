import React, { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { ErrorBoundary } from './components/ErrorBoundary';
import { installGlobalCrashGuards } from './utils/safeStorage';
import './index.css';

installGlobalCrashGuards();

const App = lazy(() => import('./App.tsx'));

const BootFallback = () => (
  <div className="min-h-[100dvh] w-full bg-[#09090b] text-[#fefce8] flex flex-col items-center justify-center p-4 gap-3">
    <div className="w-10 h-10 rounded-full border-4 border-yellow-400/25 border-t-yellow-400 animate-spin" />
    <p className="text-xs font-bold tracking-wide text-yellow-200">Loading CHIKAS.PH...</p>
  </div>
);

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <ErrorBoundary variant="page">
      <Suspense fallback={<BootFallback />}>
        <App />
      </Suspense>
    </ErrorBoundary>
  );
}
