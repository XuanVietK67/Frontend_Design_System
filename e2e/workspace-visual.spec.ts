import fs from 'node:fs';
import { expect, test } from '@playwright/test';
import { gotoSystemPage, listDensities, listPlaygroundPages, type Theme } from './helpers';

// Ảnh chuẩn của `workspace` (chỉ khu vực demo) để phát hiện thay đổi ngoài ý muốn khi thêm system khác.
// Snapshot nằm ngoài git (xem .gitignore): chưa có file thì bỏ qua, nên CI và trang mới tự bỏ qua.
// Baseline: `npx playwright test e2e/workspace-visual.spec.ts --update-snapshots` trên code của `main`.

const SYSTEM = 'workspace';
const themes: Theme[] = ['light', 'dark'];
const pages = listPlaygroundPages(SYSTEM).filter((p) => p === 'tokens' || p.startsWith('ui/'));

for (const theme of themes) {
  for (const density of listDensities(SYSTEM)) {
    for (const pageId of pages) {
      test(`${SYSTEM} · ${theme} · ${density} · ${pageId}`, async ({ page }, testInfo) => {
        const name = `${testInfo.project.name}-${theme}-${density}-${pageId.replaceAll('/', '__')}.png`;
        const mode = testInfo.config.updateSnapshots;
        const writing = mode === 'all' || mode === 'changed';
        test.skip(
          !writing && !fs.existsSync(testInfo.snapshotPath(name, { kind: 'screenshot' })),
          'chưa có ảnh chuẩn',
        );

        await gotoSystemPage(page, SYSTEM, pageId, theme, density);
        // Vùng demo: con đầu của `main` (không phải `main`, vì `main` cao theo nav cùng hàng flex).
        const area = page.locator('main > :first-child');
        await expect(area).toBeVisible();
        await expect(area).toHaveScreenshot(name, { animations: 'disabled' });
      });
    }
  }
}
