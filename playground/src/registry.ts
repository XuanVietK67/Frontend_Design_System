import type { ComponentType } from 'react';

export interface DemoModule {
  title: string;
  default: ComponentType;
}

export interface DemoEntry {
  id: string;
  title: string;
  Component: ComponentType;
}

const rawTokenModules = import.meta.glob('../../systems/*/tokens.css', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const uiDemoModules = import.meta.glob('../../core/ui/**/*.demo.tsx', {
  eager: true,
}) as Record<string, DemoModule>;

const patternDemoModules = import.meta.glob('../../systems/*/patterns/**/*.demo.tsx', {
  eager: true,
}) as Record<string, DemoModule>;

function stemFromPath(filePath: string): string {
  const parts = filePath.split('/');
  const fileName = parts[parts.length - 1] ?? '';
  return fileName.replace(/\.demo\.tsx$/, '');
}

const systemTokensMap: Record<string, string> = {};
for (const [filePath, css] of Object.entries(rawTokenModules)) {
  const match = filePath.match(/\/systems\/([^/]+)\/tokens\.css$/);
  if (match) {
    systemTokensMap[match[1]] = css;
  }
}

export const SYSTEM_IDS: string[] = Object.keys(systemTokensMap).sort();

export function getSystemTokensCss(systemId: string): string {
  return systemTokensMap[systemId] ?? '';
}

export const UI_PAGES: DemoEntry[] = Object.entries(uiDemoModules)
  .map(([filePath, mod]) => {
    const stem = stemFromPath(filePath);
    return {
      id: `ui/${stem}`,
      title: mod.title || stem,
      Component: mod.default,
    };
  })
  .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

const patternsBySystem: Record<string, DemoEntry[]> = {};
for (const [filePath, mod] of Object.entries(patternDemoModules)) {
  const match = filePath.match(/\/systems\/([^/]+)\/patterns\//);
  if (!match) continue;
  const systemId = match[1];
  const stem = stemFromPath(filePath);
  if (!patternsBySystem[systemId]) {
    patternsBySystem[systemId] = [];
  }
  patternsBySystem[systemId].push({
    id: `patterns/${stem}`,
    title: mod.title || stem,
    Component: mod.default,
  });
}

for (const list of Object.values(patternsBySystem)) {
  list.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

export function getPatternPages(systemId: string): DemoEntry[] {
  return patternsBySystem[systemId] ?? [];
}
