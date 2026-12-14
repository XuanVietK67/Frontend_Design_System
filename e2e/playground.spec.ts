import { test } from '@playwright/test';
import { checkPlaygroundPage, listPlaygroundPages, listSystems, type Theme } from './helpers';

const themes: Theme[] = ['light', 'dark'];

for (const system of listSystems()) {
  for (const theme of themes) {
    for (const pageId of listPlaygroundPages(system)) {
      test(`${system} · ${theme} · ${pageId}`, async ({ page }, testInfo) => {
        await checkPlaygroundPage(page, testInfo, { system, theme, pageId });
      });
    }
  }
}
