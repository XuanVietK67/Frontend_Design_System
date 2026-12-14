import { SYSTEM_IDS, getSystemTokensCss } from './registry';

export type Theme = 'light' | 'dark';

export interface PlaygroundState {
  system: string;
  theme: Theme;
  page: string;
}

const STYLE_ELEMENT_ID = 'ds-tokens';

export function getDefaultSystem(): string {
  return SYSTEM_IDS[0] ?? '';
}

export function readStateFromUrl(search: string = window.location.search): PlaygroundState {
  const params = new URLSearchParams(search);
  const requestedSystem = params.get('system') ?? '';
  const system = SYSTEM_IDS.includes(requestedSystem) ? requestedSystem : getDefaultSystem();
  const theme: Theme = params.get('theme') === 'dark' ? 'dark' : 'light';
  const page = params.get('page') || 'tokens';
  return { system, theme, page };
}

export function buildUrl(state: PlaygroundState): string {
  const params = new URLSearchParams();
  if (state.system) params.set('system', state.system);
  params.set('theme', state.theme);
  params.set('page', state.page);
  return `/?${params.toString()}`;
}

export function writeStateToUrl(state: PlaygroundState): void {
  window.history.replaceState(null, '', buildUrl(state));
}

export function applySystemAndTheme(system: string, theme: Theme): void {
  const root = document.documentElement;
  let styleEl = document.getElementById(STYLE_ELEMENT_ID) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = STYLE_ELEMENT_ID;
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = getSystemTokensCss(system);
  root.classList.toggle('dark', theme === 'dark');
  root.dataset.dsReady = 'true';
}
