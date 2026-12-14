import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter';
import { App } from './App';
import './index.css';
import { applySystemAndTheme, readStateFromUrl } from './state';

const initialState = readStateFromUrl();
applySystemAndTheme(initialState.system, initialState.theme, initialState.density);

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
