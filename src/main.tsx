import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { installGlobalCrashGuards } from './utils/safeStorage';
import './index.css';

installGlobalCrashGuards();

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <ErrorBoundary variant="page">
      <App />
    </ErrorBoundary>
  );
}
