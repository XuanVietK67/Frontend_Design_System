import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, type TestInfo } from '@playwright/test';

export type Theme = 'light' | 'dark';

export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const root = path.resolve(import.meta.dirname, '..');

const norm = (p: string) => p.split(path.sep).join('/');
const stemOf = (file: string) => path.posix.basename(norm(file)).replace(/\.demo\.tsx$/, '');

/** Thư mục có `systems/<id>/tokens.css`, theo tên. */
export function listSystems(): string[] {
  return fs
    .globSync('systems/*/tokens.css', { cwd: root })
    .map((f) => norm(f).split('/')[1])
    .sort();
}

/** `tokens` + `ui/<stem>` cho `core/ui/**\/<stem>.demo.tsx` + `patterns/<stem>` của system. */
export function listPlaygroundPages(system: string): string[] {
  const ui = fs.globSync('core/ui/**/*.demo.tsx', { cwd: root }).map((f) => `ui/${stemOf(f)}`);
  const patterns = fs
    .globSync(`systems/${system}/patterns/**/*.demo.tsx`, { cwd: root })
    .map((f) => `patterns/${stemOf(f)}`);
  return ['tokens', ...ui.sort(), ...patterns.sort()];
}

export async function checkPlaygroundPage(
  page: Page,
  testInfo: TestInfo,
  { system, theme, pageId }: { system: string; theme: Theme; pageId: string },
): Promise<void> {
  const params = new URLSearchParams({ system, theme, page: pageId });
  await page.goto(`/?${params.toString()}`);
  await page.waitForSelector('html[data-ds-ready="true"]');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('h1').first()).toBeVisible();

  // DS-CORE-30: axe 0 vi phạm.
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  const summary = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    targets: v.nodes.map((n) => n.target.join(' ')),
  }));
  expect(summary, `axe: ${system} ${theme} ${pageId}`).toEqual([]);

  // DS-CORE-40: không cuộn ngang trang.
  const width = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    inner: window.innerWidth,
  }));
  expect(width.scroll, `cuộn ngang: ${system} ${theme} ${pageId}`).toBeLessThanOrEqual(width.inner);

  const file = path.join(
    root,
    'e2e',
    'screenshots',
    testInfo.project.name,
    system,
    theme,
    `${pageId.replaceAll('/', '__')}.png`,
  );
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file, fullPage: true, animations: 'disabled' });
}
