import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import {
  AXE_TAGS,
  LONG_BUTTON,
  LONG_TAB,
  LONG_TH,
  listDensities,
  listPlaygroundPages,
  screenshotPath,
  type Density,
  type Theme,
} from './helpers';

const SYSTEM = 'workspace';

async function gotoPage(page: Page, pageId: string, theme: Theme = 'light', density: Density = 'compact') {
  const params = new URLSearchParams({ system: SYSTEM, theme, density, page: pageId });
  await page.goto(`/?${params.toString()}`);
  await page.waitForSelector('html[data-ds-ready="true"]');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('main h1').first()).toBeVisible();
}

/** Đưa focus bàn phím vào nút theo tên và nhấn Enter. */
async function pressEnterOn(page: Page, role: 'button' | 'combobox', name: string | RegExp) {
  const el = page.getByRole(role, { name });
  await el.focus();
  await expect(el).toBeFocused();
  await page.keyboard.press('Enter');
  return el;
}

const onlyDesktop = (testInfo: { project: { name: string } }) => testInfo.project.name === 'desktop';

// ---------------------------------------------------------------------------
// Cách mở từng lớp nổi bằng bàn phím (dùng cho test hành vi và test axe + ảnh).
// ---------------------------------------------------------------------------

interface Layer {
  name: string;
  pageId: string;
  shot: string;
  open: (page: Page) => Promise<void>;
  layer: (page: Page) => Locator;
}

const LAYERS: Layer[] = [
  {
    name: 'Dialog',
    pageId: 'ui/dialog',
    shot: 'ui/dialog--open',
    open: async (page) => void (await pressEnterOn(page, 'button', 'Sửa khách hàng')),
    layer: (page) => page.getByRole('dialog', { name: 'Sửa thông tin khách hàng' }),
  },
  {
    name: 'AlertDialog',
    pageId: 'ui/dialog',
    shot: 'ui/dialog--alert-open',
    open: async (page) => void (await pressEnterOn(page, 'button', 'Xóa đơn hàng')),
    layer: (page) => page.getByRole('alertdialog', { name: 'Xóa 3 đơn hàng?' }),
  },
  {
    name: 'Sheet',
    pageId: 'ui/sheet',
    shot: 'ui/sheet--open',
    open: async (page) => void (await pressEnterOn(page, 'button', 'Xem chi tiết')),
    layer: (page) => page.getByRole('dialog', { name: 'Chi tiết khách hàng' }),
  },
  {
    name: 'DropdownMenu',
    pageId: 'ui/dropdown-menu',
    shot: 'ui/dropdown-menu--open',
    open: async (page) => void (await pressEnterOn(page, 'button', 'Thao tác')),
    layer: (page) => page.getByRole('menu'),
  },
  {
    name: 'Select',
    pageId: 'ui/select',
    shot: 'ui/select--open',
    open: async (page) => void (await pressEnterOn(page, 'combobox', /Trạng thái đơn hàng/)),
    layer: (page) => page.getByRole('listbox'),
  },
  {
    name: 'Combobox',
    pageId: 'ui/combobox',
    shot: 'ui/combobox--open',
    open: async (page) => void (await pressEnterOn(page, 'combobox', /Chi nhánh/)),
    layer: (page) => page.getByPlaceholder('Tìm chi nhánh…'),
  },
  {
    name: 'CommandDialog',
    pageId: 'ui/command',
    shot: 'ui/command--open',
    open: async (page) => void (await pressEnterOn(page, 'button', 'Mở bảng lệnh')),
    layer: (page) => page.getByRole('dialog', { name: 'Bảng lệnh' }),
  },
  {
    name: 'Tooltip',
    pageId: 'ui/tooltip',
    shot: 'ui/tooltip--open',
    open: async (page) => {
      await page.getByRole('button', { name: 'Sao chép liên kết' }).focus();
    },
    layer: (page) => page.getByRole('tooltip'),
  },
];

const layerOf = (name: string) => LAYERS.find((l) => l.name === name)!;

// ---------------------------------------------------------------------------
// Focus nhìn thấy trên mọi trang ui/* (DS-CORE-31)
// ---------------------------------------------------------------------------

const uiPages = listPlaygroundPages(SYSTEM).filter((p) => p.startsWith('ui/'));

test.describe('focus nhìn thấy', () => {
  test.beforeEach(() => {
    test.skip(!onlyDesktop(test.info()),'bàn phím chỉ kiểm ở desktop');
  });

  test('có trang ui/* để kiểm', () => {
    expect(uiPages.length).toBeGreaterThanOrEqual(23);
  });

  for (const pageId of uiPages) {
    test(`${pageId}: mỗi phần tử nhận Tab trong main có outline ≥ 2px`, async ({ page }) => {
      await gotoPage(page, pageId);
      await page.locator('main h1').first().evaluate((el) => {
        el.setAttribute('tabindex', '-1');
        (el as HTMLElement).focus();
      });
      let visited = 0;
      for (let i = 0; i < 30; i++) {
        await page.keyboard.press('Tab');
        const info = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null;
          if (!el || el === document.body) return null;
          if (!el.closest('main')) return { outside: true as const };
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return { hidden: true as const };
          const s = getComputedStyle(el);
          return {
            label: `${el.tagName.toLowerCase()} ${el.getAttribute('aria-label') ?? el.textContent?.trim().slice(0, 40) ?? ''}`,
            style: s.outlineStyle,
            width: parseFloat(s.outlineWidth),
          };
        });
        if (!info) break;
        if ('outside' in info) break;
        if ('hidden' in info) continue;
        visited++;
        expect(info.style, `outline-style của ${info.label} (${pageId})`).not.toBe('none');
        expect(info.width, `outline-width của ${info.label} (${pageId})`).toBeGreaterThanOrEqual(2);
      }
      expect(visited, `${pageId}: phải Tab tới ít nhất một phần tử`).toBeGreaterThan(0);
    });
  }
});

// ---------------------------------------------------------------------------
// Hành vi bàn phím
// ---------------------------------------------------------------------------

test.describe('hành vi bàn phím', () => {
  test.beforeEach(() => {
    test.skip(!onlyDesktop(test.info()),'bàn phím chỉ kiểm ở desktop');
  });

  test('Dialog: mở, focus bị nhốt, Esc đóng, focus về nút mở', async ({ page }) => {
    await gotoPage(page, 'ui/dialog');
    const { layer } = layerOf('Dialog');
    const opener = page.getByRole('button', { name: 'Sửa khách hàng' });
    await opener.focus();
    await page.keyboard.press('Enter');
    const dialog = layer(page);
    await expect(dialog).toBeVisible();
    await expect(dialog.locator(':focus')).toHaveCount(1);
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
      await expect(dialog.locator(':focus'), `Tab lần ${i + 1} vẫn trong dialog`).toHaveCount(1);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('AlertDialog: focus đầu ở "Hủy" (DS-CORE-62)', async ({ page }) => {
    await gotoPage(page, 'ui/dialog');
    const opener = page.getByRole('button', { name: 'Xóa đơn hàng' });
    await opener.focus();
    await page.keyboard.press('Enter');
    const dialog = layerOf('AlertDialog').layer(page);
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('button', { name: 'Hủy' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('Sheet: mở, Esc đóng, focus về nút mở', async ({ page }) => {
    await gotoPage(page, 'ui/sheet');
    const opener = page.getByRole('button', { name: 'Xem chi tiết' });
    await opener.focus();
    await page.keyboard.press('Enter');
    const sheet = layerOf('Sheet').layer(page);
    await expect(sheet).toBeVisible();
    await expect(sheet.locator(':focus')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('DropdownMenu: Enter mở menu, ArrowDown đổi mục focus, Esc đóng, focus về nút mở', async ({ page }) => {
    await gotoPage(page, 'ui/dropdown-menu');
    const opener = page.getByRole('button', { name: 'Thao tác' });
    await opener.focus();
    await page.keyboard.press('Enter');
    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    const focusedText = () =>
      page.evaluate(() => (document.activeElement as HTMLElement | null)?.textContent?.trim() ?? '');
    await expect(menu.locator(':focus')).toHaveCount(1);
    const before = await focusedText();
    await page.keyboard.press('ArrowDown');
    await expect.poll(focusedText).not.toBe(before);
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('Tabs: ArrowRight từ "Tổng quan" sang "Hoạt động", panel hiện', async ({ page }) => {
    await gotoPage(page, 'ui/tabs');
    const first = page.getByRole('tab', { name: 'Tổng quan', exact: true });
    await first.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Hoạt động', exact: true })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel').first()).toBeVisible();
  });

  test('Radio: ArrowDown từ "Chuyển khoản" sang "Tiền mặt"', async ({ page }) => {
    await gotoPage(page, 'ui/radio');
    await page.getByRole('radio', { name: 'Chuyển khoản' }).focus();
    // Radix RovingFocus dời focus trong setTimeout và Radio chỉ tự chọn khi phím còn đang giữ:
    // phải giữ phím cho tới khi focus sang "Tiền mặt" rồi mới nhả.
    const cash = page.getByRole('radio', { name: 'Tiền mặt', exact: true });
    await page.keyboard.down('ArrowDown');
    await expect(cash).toBeFocused();
    await page.keyboard.up('ArrowDown');
    await expect(cash).toBeChecked();
  });

  test('Checkbox: Space đổi aria-checked', async ({ page }) => {
    await gotoPage(page, 'ui/checkbox');
    const box = page.getByRole('checkbox', { name: 'Nhận thông báo qua email' });
    await box.focus();
    const before = await box.getAttribute('aria-checked');
    await page.keyboard.press('Space');
    await expect(box).not.toHaveAttribute('aria-checked', before ?? 'false');
  });

  test('Switch: Space đổi aria-checked', async ({ page }) => {
    await gotoPage(page, 'ui/switch');
    const sw = page.getByRole('switch', { name: 'Tự động gán người phụ trách' });
    await sw.focus();
    const before = await sw.getAttribute('aria-checked');
    await page.keyboard.press('Space');
    await expect(sw).not.toHaveAttribute('aria-checked', before ?? 'false');
  });

  test('Select: mở bằng bàn phím, chọn "Đã thanh toán"', async ({ page }) => {
    await gotoPage(page, 'ui/select');
    const trigger = page.getByRole('combobox', { name: /Trạng thái đơn hàng/ });
    await trigger.focus();
    await page.keyboard.press('Enter');
    const target = page.getByRole('option', { name: 'Đã thanh toán' });
    await expect(target).toBeVisible();
    for (let i = 0; i < 6; i++) {
      if ((await target.getAttribute('data-highlighted')) !== null) break;
      await page.keyboard.press('ArrowDown');
    }
    await expect(target).toHaveAttribute('data-highlighted', '');
    await page.keyboard.press('Enter');
    await expect(trigger).toContainText('Đã thanh toán');
  });

  test('Combobox: gõ "da nang" chọn "Đà Nẵng" (không dấu)', async ({ page }) => {
    await gotoPage(page, 'ui/combobox');
    const trigger = page.getByRole('combobox', { name: /Chi nhánh/ });
    await trigger.focus();
    await page.keyboard.press('Enter');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.type('da nang');
    await expect(page.getByRole('option', { name: 'Đà Nẵng' })).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(trigger).toContainText('Đà Nẵng');
  });

  test('Command: "Mở bảng lệnh", gõ "tao don" lọc không dấu, Esc đóng', async ({ page }) => {
    await gotoPage(page, 'ui/command');
    const opener = page.getByRole('button', { name: 'Mở bảng lệnh' });
    await opener.focus();
    await page.keyboard.press('Enter');
    const dialog = layerOf('CommandDialog').layer(page);
    await expect(dialog).toBeVisible();
    await page.keyboard.type('tao don');
    await expect(dialog.getByText('Tạo đơn hàng')).toBeVisible();
    await expect(dialog.getByText('Đi tới cài đặt')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('Command: Ctrl+K mở bảng lệnh (DS-WS-07)', async ({ page }) => {
    await gotoPage(page, 'ui/command');
    await page.keyboard.press('Control+k');
    await expect(layerOf('CommandDialog').layer(page)).toBeVisible();
  });

  test('Tooltip: Tab tới "Sao chép liên kết" thì tooltip hiện', async ({ page }) => {
    await gotoPage(page, 'ui/tooltip');
    await page.locator('main h1').first().evaluate((el) => {
      el.setAttribute('tabindex', '-1');
      (el as HTMLElement).focus();
    });
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
      const label = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
      if (label === 'Sao chép liên kết') break;
    }
    await expect(page.getByRole('button', { name: 'Sao chép liên kết' })).toBeFocused();
    await expect(page.getByRole('tooltip')).toBeVisible();
    await expect(page.getByRole('tooltip')).toContainText('Sao chép liên kết');
  });

  test('Toast: "Xóa nhãn" hiện "Đã xóa nhãn" và nút "Hoàn tác"', async ({ page }) => {
    await gotoPage(page, 'ui/toast');
    await page.getByRole('button', { name: 'Xóa nhãn' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByText('Đã xóa nhãn')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Hoàn tác' })).toBeVisible();
  });

  test('Pagination: "Trang sau" chuyển sang "Trang 2" aria-current="page"', async ({ page }) => {
    await gotoPage(page, 'ui/pagination');
    await page.getByRole('button', { name: 'Trang sau' }).focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: 'Trang 2', exact: true })).toHaveAttribute('aria-current', 'page');
  });
});

// ---------------------------------------------------------------------------
// Lớp nổi đang mở: axe 0 vi phạm + ảnh `<page>--open.png`
// ---------------------------------------------------------------------------

test.describe('lớp nổi đang mở', () => {
  test.beforeEach(() => {
    test.skip(!onlyDesktop(test.info()),'lớp nổi chỉ kiểm ở desktop');
  });

  const themes: Theme[] = ['light', 'dark'];
  for (const layer of LAYERS) {
    for (const theme of themes) {
      for (const density of listDensities(SYSTEM)) {
        test(`${layer.name} · ${theme} · ${density}`, async ({ page }, testInfo) => {
          await gotoPage(page, layer.pageId, theme, density);
          await layer.open(page);
          await expect(layer.layer(page)).toBeVisible();

          const axe = new AxeBuilder({ page }).withTags(AXE_TAGS);
          // Select và DropdownMenu: Radix ẩn phần còn lại của trang (hideOthers) khi focus đã nằm trong
          // listbox/menu; axe chỉ miễn aria-hidden-focus cho role="dialog" aria-modal, nên tắt riêng rule này.
          if (layer.name === 'Select' || layer.name === 'DropdownMenu') axe.disableRules(['aria-hidden-focus']);
          const results = await axe.analyze();
          const summary = results.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            targets: v.nodes.map((n) => n.target.join(' ')),
          }));
          expect(summary, `axe khi mở ${layer.name} (${theme}, ${density})`).toEqual([]);

          await page.screenshot({
            path: screenshotPath(testInfo, SYSTEM, theme, density, layer.shot),
            fullPage: true,
            animations: 'disabled',
          });
        });
      }
    }
  }
});

// ---------------------------------------------------------------------------
// Nhãn tiếng Việt dài không vỡ Button, Tabs, header Table (desktop và mobile)
// ---------------------------------------------------------------------------

test.describe('nhãn dài', () => {
  async function expectNotClipped(el: Locator, what: string) {
    await expect(el, `${what}: phải có`).toBeVisible();
    const size = await el.evaluate((node) => ({ scroll: node.scrollWidth, client: node.clientWidth }));
    expect(size.scroll, `${what}: scrollWidth ≤ clientWidth`).toBeLessThanOrEqual(size.client);
  }

  async function expectNoPageScroll(page: Page, what: string) {
    const w = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      inner: window.innerWidth,
    }));
    expect(w.scroll, `${what}: trang không cuộn ngang`).toBeLessThanOrEqual(w.inner);
  }

  test('Button: LONG_BUTTON không bị cắt', async ({ page }) => {
    await gotoPage(page, 'ui/button');
    await expectNotClipped(page.getByRole('button', { name: LONG_BUTTON }).first(), 'Button LONG_BUTTON');
    await expectNoPageScroll(page, 'ui/button');
  });

  test('Tabs: LONG_TAB không bị cắt', async ({ page }) => {
    await gotoPage(page, 'ui/tabs');
    const tab = page.getByRole('tab', { name: LONG_TAB }).first();
    await expect(tab).toBeAttached();
    const size = await tab.evaluate((node) => ({ scroll: node.scrollWidth, client: node.clientWidth }));
    expect(size.scroll, 'Tab LONG_TAB: scrollWidth ≤ clientWidth').toBeLessThanOrEqual(size.client);
    await expectNoPageScroll(page, 'ui/tabs');
  });

  test('Table: header LONG_TH không bị cắt', async ({ page }) => {
    await gotoPage(page, 'ui/table');
    const th = page.getByRole('columnheader', { name: LONG_TH }).first();
    await expect(th).toBeAttached();
    const size = await th.evaluate((node) => ({ scroll: node.scrollWidth, client: node.clientWidth }));
    expect(size.scroll, 'TableHead LONG_TH: scrollWidth ≤ clientWidth').toBeLessThanOrEqual(size.client);
    await expectNoPageScroll(page, 'ui/table');
  });
});
