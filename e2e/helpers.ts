import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, type Locator, type Page, type TestInfo } from '@playwright/test';

export type Theme = 'light' | 'dark';
export type Density = 'compact' | 'comfortable';

export const LONG_BUTTON = 'Xuất báo cáo doanh thu theo chi nhánh quý này';
export const LONG_TAB = 'Lịch sử thay đổi và nhật ký hoạt động của khách hàng';
export const LONG_TH = 'Ngày tạo đơn hàng gần nhất của khách hàng doanh nghiệp';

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

/** `['compact', 'comfortable']` khi tokens.css có khối `[data-density="comfortable"]`, ngược lại `['compact']`. */
export function listDensities(system: string): Density[] {
  const css = fs.readFileSync(path.join(root, 'systems', system, 'tokens.css'), 'utf8');
  return /\[data-density="comfortable"\]/.test(css) ? ['compact', 'comfortable'] : ['compact'];
}

/** Đường dẫn ảnh: e2e/screenshots/<project>/<system>/<theme>/<density>/<name>.png */
export function screenshotPath(
  testInfo: TestInfo,
  system: string,
  theme: Theme,
  density: Density,
  name: string,
): string {
  const file = path.join(
    root,
    'e2e',
    'screenshots',
    testInfo.project.name,
    system,
    theme,
    density,
    `${name.replaceAll('/', '__')}.png`,
  );
  fs.mkdirSync(path.dirname(file), { recursive: true });
  return file;
}

/** `tokens` + `ui/<stem>` cho `core/ui/**\/<stem>.demo.tsx` + `patterns/<stem>` của system. */
export function listPlaygroundPages(system: string): string[] {
  const ui = fs.globSync('core/ui/**/*.demo.tsx', { cwd: root }).map((f) => `ui/${stemOf(f)}`);
  const patterns = fs
    .globSync(`systems/${system}/patterns/**/*.demo.tsx`, { cwd: root })
    .map((f) => `patterns/${stemOf(f)}`);
  return ['tokens', ...ui.sort(), ...patterns.sort()];
}

export const isDesktop = (info: TestInfo) => info.project.name === 'desktop';
export const isMobile = (info: TestInfo) => info.project.name === 'mobile';

export const LONG_CARD_TITLE = 'Nhà vườn có bếp riêng và sân rộng cho cả gia đình ở Hội An';

/** Mở `?system=<system>&page=<pageId>` và chờ DS sẵn sàng. */
export async function gotoSystemPage(
  page: Page,
  system: string,
  pageId: string,
  theme: Theme = 'light',
  density: Density = 'compact',
): Promise<void> {
  const params = new URLSearchParams({ system, theme, density, page: pageId });
  await page.goto(`/?${params.toString()}`);
  await page.waitForSelector('html[data-ds-ready="true"]');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('main h1').first()).toBeVisible();
}

/** Đưa focus bàn phím vào điều khiển theo tên và nhấn Enter. */
export async function pressEnterOn(page: Page, role: 'button' | 'combobox', name: string | RegExp) {
  const el = page.getByRole(role, { name });
  await el.focus();
  await expect(el).toBeFocused();
  await page.keyboard.press('Enter');
  return el;
}

/** Một lớp nổi (dialog, popover, menu…) và cách mở nó bằng bàn phím. */
export interface Layer {
  name: string;
  pageId: string;
  shot: string;
  open: (page: Page) => Promise<void>;
  layer: (page: Page) => Locator;
}

export const LAYERS: Layer[] = [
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
  {
    name: 'DatePicker',
    pageId: 'ui/date-picker',
    shot: 'ui/date-picker--open',
    open: async (page) => void (await pressEnterOn(page, 'button', /Ngày nhận phòng/)),
    layer: (page) => page.getByRole('dialog', { name: 'Chọn ngày' }),
  },
  {
    name: 'DateRangePicker',
    pageId: 'ui/date-picker',
    shot: 'ui/date-picker--range-open',
    open: async (page) => void (await pressEnterOn(page, 'button', /Ngày ở/)),
    layer: (page) => page.getByRole('dialog', { name: 'Chọn ngày' }),
  },
  {
    name: 'BottomSheet',
    pageId: 'ui/bottom-sheet',
    shot: 'ui/bottom-sheet--open',
    open: async (page) => void (await pressEnterOn(page, 'button', 'Bộ lọc')),
    layer: (page) => page.getByRole('dialog', { name: 'Bộ lọc' }),
  },
];

/** Select và DropdownMenu: Radix ẩn phần còn lại của trang khi focus nằm trong lớp; axe cần tắt rule này. */
export const axeDisabledFor = (layerName: string): string[] =>
  layerName === 'Select' || layerName === 'DropdownMenu' ? ['aria-hidden-focus'] : [];

/** Mở `?system=workspace&page=patterns/<stem>` và chờ DS sẵn sàng. */
export async function gotoPattern(
  page: Page,
  stem: string,
  {
    theme = 'light',
    density = 'compact',
    extra,
  }: { theme?: Theme; density?: Density; extra?: Record<string, string> } = {},
): Promise<void> {
  const params = new URLSearchParams({ system: 'workspace', theme, density, page: `patterns/${stem}`, ...extra });
  await page.goto(`/?${params.toString()}`);
  await page.waitForSelector('html[data-ds-ready="true"]');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('h1').first()).toBeVisible();
}

/** axe với các tag của DS-CORE-30; `disable` tắt rule riêng cho Select, DropdownMenu. */
export async function expectNoAxeViolations(page: Page, label: string, disable: string[] = []): Promise<void> {
  const axe = new AxeBuilder({ page }).withTags(AXE_TAGS);
  if (disable.length > 0) axe.disableRules(disable);
  const results = await axe.analyze();
  const summary = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    targets: v.nodes.map((n) => n.target.join(' ')),
  }));
  expect(summary, `axe: ${label}`).toEqual([]);
}

/** Không cuộn ngang ở mức trang (DS-CORE-40). */
export async function expectNoPageScroll(page: Page): Promise<void> {
  const w = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    inner: window.innerWidth,
  }));
  expect(w.scroll).toBeLessThanOrEqual(w.inner);
}

export async function checkPlaygroundPage(
  page: Page,
  testInfo: TestInfo,
  {
    system,
    theme,
    density,
    pageId,
    extra,
    shot,
  }: {
    system: string;
    theme: Theme;
    density: Density;
    pageId: string;
    /** Tham số URL thêm vào, ví dụ `{ state: 'loading' }`. */
    extra?: Record<string, string>;
    /** Tên ảnh (mặc định = `pageId`). */
    shot?: string;
  },
): Promise<void> {
  const params = new URLSearchParams({ system, theme, density, page: pageId, ...extra });
  await page.goto(`/?${params.toString()}`);
  await page.waitForSelector('html[data-ds-ready="true"]');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('h1').first()).toBeVisible();

  // Recharts vẽ sau khi đo khung: chờ mọi bề mặt biểu đồ có chiều rộng trước khi chạy axe.
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('.recharts-surface')).every(
      (el) => el.getBoundingClientRect().width > 0,
    ),
  );

  // DS-CORE-30: axe 0 vi phạm.
  const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
  const summary = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    targets: v.nodes.map((n) => n.target.join(' ')),
  }));
  expect(summary, `axe: ${system} ${theme} ${density} ${pageId}`).toEqual([]);

  // DS-CORE-40: không cuộn ngang trang.
  const width = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    inner: window.innerWidth,
  }));
  expect(width.scroll, `cuộn ngang: ${system} ${theme} ${density} ${pageId}`).toBeLessThanOrEqual(width.inner);

  const file = screenshotPath(testInfo, system, theme, density, shot ?? pageId);
  await page.screenshot({ path: file, fullPage: true, animations: 'disabled' });
}
