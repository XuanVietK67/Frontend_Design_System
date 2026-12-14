import { expect, test, type Page } from '@playwright/test';
import { listSystems } from './helpers';

async function open(page: Page, query = '') {
  await page.goto(`/${query}`);
  await page.waitForSelector('html[data-ds-ready="true"]');
}

test('chọn "Tối" ở "Chế độ": html có class dark, URL có theme=dark, reload giữ nguyên', async ({ page }) => {
  await open(page);
  await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);

  await page.getByLabel('Chế độ').selectOption({ label: 'Tối' });
  await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  await expect(page).toHaveURL(/theme=dark/);

  await page.reload();
  await page.waitForSelector('html[data-ds-ready="true"]');
  await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  await expect(page).toHaveURL(/theme=dark/);
});

test('"Hệ thống" liệt kê đủ mọi system', async ({ page }) => {
  await open(page);
  const options = await page.getByLabel('Hệ thống').locator('option').allTextContents();
  expect(options.map((o) => o.trim()).sort()).toEqual(listSystems());
});

test('header có "Playground", html lang="vi", nav "Danh sách trang" có link "Token"', async ({ page }) => {
  await open(page);
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
  await expect(page.locator('header').getByText('Playground')).toBeVisible();
  const nav = page.getByRole('navigation', { name: 'Danh sách trang' });
  await expect(nav.getByRole('link', { name: 'Token' })).toBeVisible();
});

test('Tab tới phần tử điều khiển đầu tiên: outline hiện, dày ≥ 2px (DS-CORE-31)', async ({ page }) => {
  await open(page);
  await page.keyboard.press('Tab');
  const outline = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    if (!el || el === document.body) return null;
    const style = getComputedStyle(el);
    return { style: style.outlineStyle, width: parseFloat(style.outlineWidth) };
  });
  expect(outline, 'Tab phải đưa focus vào một phần tử').not.toBeNull();
  expect(outline!.style).not.toBe('none');
  expect(outline!.width).toBeGreaterThanOrEqual(2);
});

test('page id lạ: h1 "Không tìm thấy trang" và link "Về trang Token"', async ({ page }) => {
  await open(page, '?page=khong-co-trang-nay');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Không tìm thấy trang');
  await page.getByRole('link', { name: 'Về trang Token' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Token');
});

test('system lạ: quay về system mặc định (đầu tiên theo tên)', async ({ page }) => {
  await open(page, '?system=khong-ton-tai');
  await expect(page.getByLabel('Hệ thống')).toHaveValue(listSystems()[0]);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
