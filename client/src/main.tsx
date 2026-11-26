import React from 'react';
import ReactDOM from 'react-dom/client';
import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import '@fontsource-variable/jetbrains-mono';
import './index.css';
import App from './App';

// Resolve the theme before first paint so there is no flash. This cannot be an
// inline script because the production CSP forbids inline JavaScript.
try {
  const saved = localStorage.getItem('privora_theme');
  document.documentElement.setAttribute('data-theme', saved === 'light' ? 'light' : 'dark');
} catch {
  document.documentElement.setAttribute('data-theme', 'dark');
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
