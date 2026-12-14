import { SYSTEM_IDS, getSystemTokensCss } from './registry';

export type Theme = 'light' | 'dark';
export type Density = 'compact' | 'comfortable';

export interface PlaygroundState {
  system: string;
  theme: Theme;
  density: Density;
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
  const density: Density = params.get('density') === 'comfortable' ? 'comfortable' : 'compact';
  const page = params.get('page') || 'tokens';
  return { system, theme, density, page };
}

export function buildUrl(state: PlaygroundState): string {
  const params = new URLSearchParams();
  if (state.system) params.set('system', state.system);
  params.set('theme', state.theme);
  params.set('density', state.density);
  params.set('page', state.page);
  return `/?${params.toString()}`;
}

export function writeStateToUrl(state: PlaygroundState): void {
  window.history.replaceState(null, '', buildUrl(state));
}

export function applySystemAndTheme(
  system: string,
  theme: Theme,
  density: Density = 'compact',
): void {
  const root = document.documentElement;
  let styleEl = document.getElementById(STYLE_ELEMENT_ID) as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = STYLE_ELEMENT_ID;
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = getSystemTokensCss(system);
  root.classList.toggle('dark', theme === 'dark');
  root.dataset.density = density;
  root.dataset.dsReady = 'true';
}
