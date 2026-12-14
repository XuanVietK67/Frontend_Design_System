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

test('chọn "Thoáng" ở "Mật độ": html data-density, URL có density=comfortable, reload giữ nguyên', async ({ page }) => {
  await open(page);
  await expect(page.locator('html')).toHaveAttribute('data-density', 'compact');
  await expect(page.getByRole('combobox', { name: 'Mật độ' }).locator('option')).toHaveText(['Gọn', 'Thoáng']);

  await page.getByRole('combobox', { name: 'Mật độ' }).selectOption({ label: 'Thoáng' });
  await expect(page.locator('html')).toHaveAttribute('data-density', 'comfortable');
  await expect(page).toHaveURL(/density=comfortable/);

  await page.reload();
  await page.waitForSelector('html[data-ds-ready="true"]');
  await expect(page.locator('html')).toHaveAttribute('data-density', 'comfortable');
  await expect(page.getByRole('combobox', { name: 'Mật độ' })).toHaveValue('comfortable');
});

test('density lạ về compact', async ({ page }) => {
  await open(page, '?density=khong-co');
  await expect(page.locator('html')).toHaveAttribute('data-density', 'compact');
});

test('workspace: --ds-row-h tính được khác nhau giữa hai mật độ', async ({ page }) => {
  // Đo chiều cao thật của một phần tử `h-row` ở mỗi mật độ: tính được, không phải chuỗi thô.
  const rowH = async (density: string) => {
    await open(page, `?system=workspace&density=${density}`);
    return page.evaluate(() => {
      const probe = document.createElement('div');
      probe.style.height = 'var(--ds-row-h)';
      probe.style.position = 'absolute';
      document.body.appendChild(probe);
      const h = probe.getBoundingClientRect().height;
      probe.remove();
      return h;
    });
  };
  const compact = await rowH('compact');
  const comfortable = await rowH('comfortable');
  expect(compact).toBeGreaterThan(0);
  expect(comfortable).toBeGreaterThan(compact);
});

test('workspace: font body bắt đầu bằng "Inter Variable" và có glyph tiếng Việt (DS-CORE-51)', async ({ page }) => {
  await open(page, '?system=workspace');
  await page.evaluate(() => document.fonts.ready);
  const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  expect(family).toMatch(/^"?Inter Variable"?/);
  const ok = await page.evaluate(() => document.fonts.check('14px "Inter Variable"', 'ắ ộ ữ'));
  expect(ok).toBe(true);
});

test('friendly: font body bắt đầu bằng "Plus Jakarta Sans Variable" và có glyph tiếng Việt (DS-CORE-51)', async ({ page }) => {
  await open(page, '?system=friendly');
  await page.evaluate(() => document.fonts.ready);
  const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
  expect(family).toMatch(/^"?Plus Jakarta Sans Variable"?/);
  const ok = await page.evaluate(() => document.fonts.check('16px "Plus Jakarta Sans Variable"', 'ắ ộ ữ'));
  expect(ok).toBe(true);
});

test('friendly: --ds-control-h-sm tính ra ≥ 44px (DS-FR-01)', async ({ page }) => {
  await open(page, '?system=friendly');
  const h = await page.evaluate(() => {
    const probe = document.createElement('div');
    probe.style.height = 'var(--ds-control-h-sm)';
    probe.style.position = 'absolute';
    document.body.appendChild(probe);
    const v = probe.getBoundingClientRect().height;
    probe.remove();
    return v;
  });
  expect(h).toBeGreaterThanOrEqual(44);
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

test('workspace: vào trang pattern thì nav "Danh sách trang" biến mất; Back đưa nó trở lại', async ({ page }) => {
  await open(page, '?system=workspace');
  const nav = page.getByRole('navigation', { name: 'Danh sách trang' });
  await expect(nav).toBeVisible();

  await nav.getByRole('link', { name: 'Khách hàng' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Khách hàng' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Danh sách trang' })).toHaveCount(0);

  await page.goBack();
  await page.waitForSelector('html[data-ds-ready="true"]');
  await expect(page.getByRole('navigation', { name: 'Danh sách trang' })).toBeVisible();
});

test('system lạ: quay về system mặc định (đầu tiên theo tên)', async ({ page }) => {
  await open(page, '?system=khong-ton-tai');
  await expect(page.getByLabel('Hệ thống')).toHaveValue(listSystems()[0]);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
