import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';
import { loadState, resolveCustomThemes } from './app/state/persistence';
import { findTheme } from './theme/registry';
import { applyTheme } from './theme/apply';
import { StoreProvider } from './app/state/store';
import './styles/fonts.css';
import './styles/app.css';

const container = document.getElementById('root');
if (!container) throw new Error('Root element #root is missing from index.html');

// Apply the validated saved theme before React mounts, using the same token pipeline.
const saved = loadState();
applyTheme(findTheme(saved.settings.themeId, resolveCustomThemes(saved.customThemes)));

createRoot(container).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
);
