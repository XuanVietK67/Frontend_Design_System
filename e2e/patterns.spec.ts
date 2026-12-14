import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page, type TestInfo } from '@playwright/test';
import { AXE_TAGS, checkPlaygroundPage, screenshotPath, type Density, type Theme } from './helpers';

const SYSTEM = 'workspace';
const THEMES: Theme[] = ['light', 'dark'];

const isDesktop = (info: TestInfo) => info.project.name === 'desktop';
const isMobile = (info: TestInfo) => info.project.name === 'mobile';

async function gotoPattern(
  page: Page,
  stem: string,
  { theme = 'light', density = 'compact', state }: { theme?: Theme; density?: Density; state?: string } = {},
) {
  const params = new URLSearchParams({ system: SYSTEM, theme, density, page: `patterns/${stem}` });
  if (state) params.set('state', state);
  await page.goto(`/?${params.toString()}`);
  await page.waitForSelector('html[data-ds-ready="true"]');
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator('h1').first()).toBeVisible();
}

const pageParam = (stem: string) => new RegExp(`page=patterns(%2F|/)${stem}(&|$)`);

/** Trích tên tiếng Việt thành chữ không dấu, thường (gõ tìm không dấu). */
const plain = (s: string) =>
  s
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

const digits = async (el: Locator) => Number(((await el.textContent()) ?? '').replace(/\D/g, ''));

// ---------------------------------------------------------------------------
// 5 trạng thái: loading, empty, error, forbidden (success đã có ở playground.spec)
// ---------------------------------------------------------------------------

const STATE_CASES: { stem: string; titles: Record<'empty' | 'error' | 'forbidden', string> }[] = [
  {
    stem: 'record-list',
    titles: {
      empty: 'Chưa có khách hàng',
      error: 'Không tải được danh sách khách hàng.',
      forbidden: 'Bạn không có quyền xem khách hàng',
    },
  },
  {
    stem: 'task-list',
    titles: {
      empty: 'Chưa có công việc',
      error: 'Không tải được danh sách công việc.',
      forbidden: 'Bạn không có quyền xem công việc',
    },
  },
  {
    stem: 'transaction-overview',
    titles: {
      empty: 'Chưa có đơn hàng',
      error: 'Không tải được số liệu đơn hàng.',
      forbidden: 'Bạn không có quyền xem đơn hàng',
    },
  },
  {
    stem: 'inbox',
    titles: {
      empty: 'Chưa có hội thoại',
      error: 'Không tải được hộp thư.',
      forbidden: 'Bạn không có quyền xem hộp thư',
    },
  },
  {
    stem: 'calendar',
    titles: {
      empty: 'Chưa có sự kiện',
      error: 'Không tải được lịch.',
      forbidden: 'Bạn không có quyền xem lịch',
    },
  },
  {
    stem: 'approval-queue',
    titles: {
      empty: 'Không có đề nghị chờ duyệt',
      error: 'Không tải được danh sách đề nghị.',
      forbidden: 'Bạn không có quyền duyệt đề nghị chi',
    },
  },
];

test.describe('trạng thái của pattern', () => {
  for (const { stem, titles } of STATE_CASES) {
    for (const state of ['loading', 'empty', 'error', 'forbidden'] as const) {
      for (const theme of THEMES) {
        test(`${stem} · ${state} · ${theme}`, async ({ page }, testInfo) => {
          await checkPlaygroundPage(page, testInfo, {
            system: SYSTEM,
            theme,
            density: 'compact',
            pageId: `patterns/${stem}`,
            extra: { state },
            shot: `patterns/${stem}--${state}`,
          });
          // Toolbar và h1 giữ nguyên ở mọi trạng thái.
          await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
          if (state === 'loading') {
            await expect(page.locator('[aria-busy="true"]').first()).toBeVisible();
          } else {
            await expect(page.getByText(titles[state], { exact: true }).first()).toBeVisible();
          }
        });
      }
    }
  }

  const AFTER_RETRY: Record<string, (page: Page) => Locator> = {
    'record-list': (page) => page.getByRole('table', { name: 'Danh sách khách hàng' }),
    'task-list': (page) => page.getByRole('heading', { level: 2, name: /^Cần làm \(/ }),
    'transaction-overview': (page) => page.getByRole('table', { name: 'Đơn hàng gần đây' }),
    inbox: (page) => page.getByRole('heading', { level: 2, name: 'Danh sách hội thoại' }),
    calendar: (page) => page.getByRole('region', { name: 'Lịch tuần' }),
    'approval-queue': (page) => page.getByRole('table', { name: 'Danh sách đề nghị chi' }),
  };
  for (const { stem } of STATE_CASES) {
    test(`${stem} · error → "Thử lại" → có dữ liệu`, async ({ page }, testInfo) => {
      test.skip(!isDesktop(testInfo), 'chỉ desktop');
      await gotoPattern(page, stem, { state: 'error' });
      await page.getByRole('button', { name: 'Thử lại' }).click();
      await expect(AFTER_RETRY[stem](page)).toBeVisible();
    });
  }
});

// ---------------------------------------------------------------------------
// App shell
// ---------------------------------------------------------------------------

test.describe('app shell (desktop)', () => {
  test.beforeEach(() => {
    test.skip(!isDesktop(test.info()), 'chỉ desktop');
  });

  test('Control+K mở "Bảng lệnh", gõ không dấu lọc, Enter điều hướng', async ({ page }) => {
    await gotoPattern(page, 'app-shell');
    await page.keyboard.press('Control+k');
    const dialog = page.getByRole('dialog', { name: 'Bảng lệnh' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByPlaceholder('Nhập lệnh hoặc tìm kiếm…')).toBeFocused();

    await page.keyboard.type('khach hang');
    await expect(dialog.getByRole('option', { name: 'Đi tới khách hàng' })).toBeVisible();
    await expect(dialog.getByRole('option', { name: 'Đi tới công việc' })).toHaveCount(0);

    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(pageParam('record-list'));
    await expect(page.getByRole('heading', { level: 1, name: 'Khách hàng' })).toBeVisible();
  });

  test('nút "Tìm kiếm hoặc chạy lệnh" mở bảng lệnh; Esc đóng và trả focus về nút', async ({ page }) => {
    await gotoPattern(page, 'app-shell');
    const button = page.getByRole('button', { name: 'Tìm kiếm hoặc chạy lệnh' });
    await button.click();
    await expect(page.getByRole('dialog', { name: 'Bảng lệnh' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Bảng lệnh' })).toHaveCount(0);
    await expect(button).toBeFocused();
  });

  test('"Thu gọn thanh bên": aria-expanded=false, nút đổi tên, link vẫn có tên, nav hẹp hơn', async ({ page }) => {
    await gotoPattern(page, 'app-shell');
    const nav = page.getByRole('navigation', { name: 'Điều hướng chính' });
    const widthOf = async () => (await nav.boundingBox())!.width;
    const before = await widthOf();

    const collapse = page.getByRole('button', { name: 'Thu gọn thanh bên' });
    await expect(collapse).toHaveAttribute('aria-expanded', 'true');
    await collapse.click();

    const expand = page.getByRole('button', { name: 'Mở rộng thanh bên' });
    await expect(expand).toHaveAttribute('aria-expanded', 'false');
    await expect(nav.getByRole('link', { name: 'Khách hàng' })).toBeVisible();
    await expect.poll(widthOf).toBeLessThan(before);
  });

  test('nav chính có link "Tổng quan" aria-current="page"', async ({ page }) => {
    await gotoPattern(page, 'app-shell');
    const nav = page.getByRole('navigation', { name: 'Điều hướng chính' });
    await expect(nav.getByRole('link', { name: 'Tổng quan' })).toHaveAttribute('aria-current', 'page');
  });
});

test.describe('app shell (mobile)', () => {
  test.beforeEach(() => {
    test.skip(!isMobile(test.info()), 'chỉ mobile');
  });

  test('thanh bên ẩn; "Mở menu điều hướng" mở Sheet "Điều hướng"; Esc trả focus về nút', async ({ page }) => {
    await gotoPattern(page, 'app-shell');
    await expect(page.getByRole('navigation', { name: 'Điều hướng chính' })).toBeHidden();

    const button = page.getByRole('button', { name: 'Mở menu điều hướng' });
    await button.click();
    const dialog = page.getByRole('dialog', { name: 'Điều hướng' });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('link', { name: 'Công việc' })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(button).toBeFocused();
  });
});

// ---------------------------------------------------------------------------
// Record
// ---------------------------------------------------------------------------

test.describe('record (desktop)', () => {
  test.beforeEach(() => {
    test.skip(!isDesktop(test.info()), 'chỉ desktop');
  });

  const table = (page: Page) => page.getByRole('table', { name: 'Danh sách khách hàng' });
  const rows = (page: Page) => table(page).locator('tbody tr');
  /** Nút tên khách hàng của dòng (nút đầu tiên trong dòng; Checkbox có role checkbox). */
  const nameButton = (page: Page, i: number) => rows(page).nth(i).getByRole('button').first();

  test('↑/↓ chuyển focus sang cùng cột ở dòng kề', async ({ page }) => {
    await gotoPattern(page, 'record-list');
    await nameButton(page, 0).focus();
    await page.keyboard.press('ArrowDown');
    await expect(nameButton(page, 1)).toBeFocused();
    await page.keyboard.press('ArrowUp');
    await expect(nameButton(page, 0)).toBeFocused();
  });

  test('Enter trên tên mở Sheet xem nhanh; Esc đóng, focus về nút tên', async ({ page }) => {
    await gotoPattern(page, 'record-list');
    const button = nameButton(page, 0);
    const name = ((await button.textContent()) ?? '').trim();
    await button.focus();
    await page.keyboard.press('Enter');

    const dialog = page.getByRole('dialog', { name });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('link', { name: 'Mở trang chi tiết' })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(button).toBeFocused();
  });

  test('sắp xếp "Doanh thu": aria-sort ascending rồi descending', async ({ page }) => {
    await gotoPattern(page, 'record-list');
    const th = table(page).getByRole('columnheader', { name: 'Doanh thu' });
    const revenue = (i: number) => rows(page).nth(i).locator('td').nth(6);

    await expect(th).toHaveAttribute('aria-sort', 'none');
    await th.getByRole('button', { name: 'Doanh thu' }).click();
    await expect(th).toHaveAttribute('aria-sort', 'ascending');
    expect(await digits(revenue(0))).toBeLessThanOrEqual(await digits(revenue(1)));

    await th.getByRole('button', { name: 'Doanh thu' }).click();
    await expect(th).toHaveAttribute('aria-sort', 'descending');
    expect(await digits(revenue(0))).toBeGreaterThanOrEqual(await digits(revenue(1)));
  });

  test('chọn 2 dòng → thanh hàng loạt; xóa qua AlertDialog (focus "Hủy") và toast', async ({ page }) => {
    await gotoPattern(page, 'record-list');
    const before = await rows(page).count();

    for (const i of [0, 1]) {
      const box = rows(page).nth(i).getByRole('checkbox');
      await box.focus();
      await page.keyboard.press('Space');
      await expect(box).toBeChecked();
    }
    await expect(page.getByText('Đã chọn 2 khách hàng')).toBeVisible();

    await page.getByRole('button', { name: 'Xóa 2 khách hàng' }).click();
    const alert = page.getByRole('alertdialog', { name: 'Xóa 2 khách hàng?' });
    await expect(alert).toBeVisible();
    await expect(alert.getByRole('button', { name: 'Hủy' })).toBeFocused();

    await alert.getByRole('button', { name: 'Xóa 2 khách hàng' }).click();
    await expect(rows(page)).toHaveCount(before - 2);
    await expect(page.getByText('Đã xóa 2 khách hàng')).toBeVisible();
  });

  test('sửa tại chỗ số điện thoại: lỗi, Esc hủy, Enter lưu và toast', async ({ page }) => {
    await gotoPattern(page, 'record-list');
    const row = rows(page).nth(0);
    const edit = row.getByRole('button', { name: /^Sửa số điện thoại/ });
    const oldLabel = await edit.getAttribute('aria-label');

    await edit.focus();
    await page.keyboard.press('Enter');
    const input = row.getByRole('textbox', { name: /^Số điện thoại của/ });
    await expect(input).toBeFocused();

    await page.keyboard.type('123');
    await page.keyboard.press('Enter');
    await expect(row.getByText('Số điện thoại cần 10 chữ số')).toBeVisible();
    await expect(input).toHaveAttribute('aria-invalid', 'true');

    await page.keyboard.press('Escape');
    await expect(input).toHaveCount(0);
    await expect(edit).toBeFocused();
    await expect(edit).toHaveAttribute('aria-label', oldLabel!);

    await page.keyboard.press('Enter');
    await expect(input).toBeFocused();
    await page.keyboard.type('0912345678');
    await page.keyboard.press('Enter');
    await expect(row.getByRole('button', { name: /^Sửa số điện thoại/ })).toContainText('0912345678');
    await expect(page.getByText('Đã cập nhật số điện thoại')).toBeVisible();
  });

  test('ô "Tìm khách hàng" khớp khi gõ không dấu', async ({ page }) => {
    await gotoPattern(page, 'record-list');
    const name = ((await nameButton(page, 0).textContent()) ?? '').trim();
    await page.getByLabel('Tìm khách hàng').fill(plain(name));
    await expect(rows(page).first().getByRole('button', { name })).toBeVisible();
    await expect(page.getByText('Không có khách hàng phù hợp')).toHaveCount(0);
  });

  test('tìm không ra → "Không có khách hàng phù hợp" và "Xóa tìm kiếm"', async ({ page }) => {
    await gotoPattern(page, 'record-list');
    await page.getByLabel('Tìm khách hàng').fill('zzzzzz');
    await expect(page.getByText('Không có khách hàng phù hợp')).toBeVisible();
    await page.getByRole('button', { name: 'Xóa tìm kiếm' }).click();
    await expect(rows(page).first()).toBeVisible();
  });
});

// ---------------------------------------------------------------------------
// Task
// ---------------------------------------------------------------------------

test.describe('task (desktop)', () => {
  test.beforeEach(() => {
    test.skip(!isDesktop(test.info()), 'chỉ desktop');
  });

  async function openBoard(page: Page) {
    await gotoPattern(page, 'task-list');
    await page.getByRole('tab', { name: 'Danh sách' }).focus();
    await page.keyboard.press('ArrowRight');
    const region = page.getByRole('region', { name: 'Bảng công việc' });
    await expect(region).toBeVisible();
    return region;
  }
  const column = (region: Locator, label: string) =>
    region.locator('section').filter({ has: region.page().getByRole('heading', { level: 2, name: new RegExp(`^${label}`) }) });

  test('chế độ "Bảng": 4 cột theo trạng thái; chuyển thẻ qua menu và "Hoàn tác"', async ({ page }) => {
    const region = await openBoard(page);
    await expect(region.getByRole('heading', { level: 2 })).toHaveText([
      /^Cần làm/,
      /^Đang làm/,
      /^Đang xem xét/,
      /^Hoàn thành/,
    ]);

    const card = column(region, 'Cần làm').locator('article').first();
    const label = await card.getByRole('button', { name: /^Thao tác cho / }).getAttribute('aria-label');
    const code = label!.replace('Thao tác cho ', '');

    await card.getByRole('button', { name: `Thao tác cho ${code}` }).click();
    await page.getByRole('menuitem', { name: 'Chuyển sang Đang làm' }).click();
    await expect(column(region, 'Đang làm').locator('article').filter({ hasText: code })).toBeVisible();
    await expect(page.getByText(`Đã chuyển ${code} sang Đang làm`)).toBeVisible();

    await page.getByRole('button', { name: 'Hoàn tác' }).click();
    await expect(column(region, 'Cần làm').locator('article').filter({ hasText: code })).toBeVisible();
    await expect(column(region, 'Đang làm').locator('article').filter({ hasText: code })).toHaveCount(0);
  });

  test('bộ lọc "Hoàn thành": chip hiện, chỉ còn nhóm "Hoàn thành"; "Xóa bộ lọc" trả đủ nhóm', async ({ page }) => {
    await gotoPattern(page, 'task-list');
    const groups = page.getByRole('heading', { level: 2 });
    await expect(groups).toHaveCount(4);

    await page.getByRole('button', { name: 'Bộ lọc' }).click();
    await page.getByRole('menuitemcheckbox', { name: 'Hoàn thành' }).click();
    await page.keyboard.press('Escape');

    await expect(page.getByText('Trạng thái: Hoàn thành')).toBeVisible();
    await expect(groups).toHaveText([/^Hoàn thành \(/]);

    await page.getByRole('button', { name: 'Xóa bộ lọc' }).click();
    await expect(groups).toHaveCount(4);
  });

  test('"Nhóm theo" → "Người phụ trách": có nhóm "Chưa giao"', async ({ page }) => {
    await gotoPattern(page, 'task-list');
    await page.getByRole('combobox', { name: 'Nhóm theo' }).click();
    await page.getByRole('option', { name: 'Người phụ trách' }).click();
    await expect(page.getByRole('heading', { level: 2, name: /^Chưa giao/ })).toBeVisible();
  });
});

// ---------------------------------------------------------------------------
// Transaction
// ---------------------------------------------------------------------------

test.describe('transaction (desktop)', () => {
  test.beforeEach(() => {
    test.skip(!isDesktop(test.info()), 'chỉ desktop');
  });

  test('biểu đồ: figure, role="img" có tóm tắt, bảng số liệu 30 dòng', async ({ page }) => {
    await gotoPattern(page, 'transaction-overview');
    const figure = page.locator('figure').filter({ hasText: 'Doanh thu theo ngày' });
    await expect(figure).toBeVisible();
    await expect(figure.locator('[role="img"]').first()).toHaveAttribute('aria-label', /₫/);

    await figure.getByText('Xem số liệu theo ngày').click();
    await expect(figure.getByRole('table', { name: 'Doanh thu theo ngày' }).locator('tbody tr')).toHaveCount(30);
  });

  test('số liệu "Doanh thu" có đơn vị ₫', async ({ page }) => {
    await gotoPattern(page, 'transaction-overview');
    const label = page.locator('main').getByText('Doanh thu', { exact: true }).first();
    await expect(label.locator('xpath=..')).toContainText('₫');
  });

  test('link mã đơn đầu bảng mở trang chi tiết', async ({ page }) => {
    await gotoPattern(page, 'transaction-overview');
    const table = page.getByRole('table', { name: 'Đơn hàng gần đây' });
    await table.locator('tbody tr').first().getByRole('link').first().click();
    await expect(page).toHaveURL(pageParam('transaction-detail'));
    await expect(page.getByRole('heading', { level: 1, name: /^Đơn hàng DH-/ })).toBeVisible();
  });

  test('chi tiết: lịch sử ≥ 4 mục có time[datetime]', async ({ page }) => {
    await gotoPattern(page, 'transaction-detail');
    const history = page.locator('ol').filter({ has: page.locator('time[datetime]') });
    expect(await history.locator(':scope > li').count()).toBeGreaterThanOrEqual(4);
    expect(await history.locator('time[datetime]').count()).toBeGreaterThanOrEqual(4);
  });

  test('chi tiết: thêm ghi chú rỗng báo lỗi, hợp lệ thì lên đầu danh sách kèm toast', async ({ page }) => {
    await gotoPattern(page, 'transaction-detail');
    const field = page.getByLabel('Ghi chú mới');
    await page.getByRole('button', { name: 'Thêm ghi chú' }).click();
    await expect(page.getByText('Nhập nội dung ghi chú')).toBeVisible();
    await expect(field).toBeFocused();

    const note = 'Đã gọi khách xác nhận địa chỉ giao hàng.';
    await field.fill(note);
    await page.getByRole('button', { name: 'Thêm ghi chú' }).click();

    const item = page.getByText(note).locator('xpath=ancestor::li[1]');
    await expect(item).toBeVisible();
    await expect(item).toContainText('Bạn');
    expect(await item.evaluate((el) => el.previousElementSibling === null)).toBe(true);
    await expect(page.getByText('Đã thêm ghi chú')).toBeVisible();
  });

  test('chi tiết: "Hoàn tiền" mở AlertDialog, focus ở "Hủy"', async ({ page }) => {
    await gotoPattern(page, 'transaction-detail');
    await page.getByRole('button', { name: 'Hoàn tiền', exact: true }).click();
    const alert = page.getByRole('alertdialog');
    await expect(alert).toBeVisible();
    await expect(alert.getByRole('button', { name: 'Hủy' })).toBeFocused();
  });
});

// ---------------------------------------------------------------------------
// Mobile 390: không cuộn ngang trang; bảng tự cuộn trong khung của nó
// ---------------------------------------------------------------------------

test.describe('mobile 390', () => {
  test.beforeEach(() => {
    test.skip(!isMobile(test.info()), 'chỉ mobile');
  });

  async function expectNoPageScroll(page: Page) {
    const w = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      inner: window.innerWidth,
    }));
    expect(w.scroll).toBeLessThanOrEqual(w.inner);
  }

  test('record-list: trang không cuộn ngang, khung bảng cuộn được', async ({ page }) => {
    await gotoPattern(page, 'record-list');
    await expectNoPageScroll(page);
    const scrollable = await page.getByRole('table', { name: 'Danh sách khách hàng' }).evaluate((table) => {
      for (let el = table.parentElement; el; el = el.parentElement) {
        const ox = getComputedStyle(el).overflowX;
        if (ox === 'auto' || ox === 'scroll') return el.scrollWidth > el.clientWidth;
      }
      return false;
    });
    expect(scrollable, 'khung bảng phải cuộn ngang được').toBe(true);
  });

  test('task-list chế độ "Bảng": trang không cuộn ngang, region cuộn được', async ({ page }) => {
    await gotoPattern(page, 'task-list');
    await page.getByRole('tab', { name: 'Bảng' }).click();
    const region = page.getByRole('region', { name: 'Bảng công việc' });
    await expect(region).toBeVisible();
    await expectNoPageScroll(page);
    const size = await region.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    expect(size.scroll).toBeGreaterThan(size.client);
  });
});

// ---------------------------------------------------------------------------
// Lớp nổi và chế độ Bảng: axe 0 vi phạm + ảnh `patterns/<stem>--<tên>.png`
// ---------------------------------------------------------------------------

interface Scene {
  name: string;
  stem: string;
  onlyProject?: 'desktop' | 'mobile';
  open: (page: Page) => Promise<void>;
  visible: (page: Page) => Locator;
}

const SCENES: Scene[] = [
  {
    name: 'command',
    stem: 'app-shell',
    open: async (page) => {
      await page.keyboard.press('Control+k');
    },
    visible: (page) => page.getByRole('dialog', { name: 'Bảng lệnh' }),
  },
  {
    name: 'mobile-nav',
    stem: 'app-shell',
    onlyProject: 'mobile',
    open: async (page) => {
      await page.getByRole('button', { name: 'Mở menu điều hướng' }).click();
    },
    visible: (page) => page.getByRole('dialog', { name: 'Điều hướng' }),
  },
  {
    name: 'quick-view',
    stem: 'record-list',
    open: async (page) => {
      await page.getByRole('table', { name: 'Danh sách khách hàng' }).locator('tbody tr').first().getByRole('button').first().click();
    },
    visible: (page) => page.getByRole('dialog').filter({ hasText: 'Xem nhanh khách hàng' }),
  },
  {
    name: 'board',
    stem: 'task-list',
    open: async (page) => {
      await page.getByRole('tab', { name: 'Bảng' }).click();
    },
    visible: (page) => page.getByRole('region', { name: 'Bảng công việc' }),
  },
  {
    name: 'shortcuts',
    stem: 'inbox',
    onlyProject: 'desktop',
    open: async (page) => {
      await page.getByRole('button', { name: 'Phím tắt' }).click();
    },
    visible: (page) => page.getByRole('dialog', { name: 'Phím tắt' }),
  },
  {
    name: 'compose-note-expanded',
    stem: 'inbox',
    onlyProject: 'desktop',
    open: async (page) => {
      await page.getByRole('tablist', { name: 'Loại tin' }).getByRole('tab', { name: 'Ghi chú nội bộ' }).click();
      await page.getByRole('button', { name: 'Mở rộng khung soạn' }).click();
    },
    visible: (page) => page.getByRole('button', { name: 'Thu gọn khung soạn' }),
  },
  {
    name: 'event-sheet',
    stem: 'calendar',
    onlyProject: 'desktop',
    open: async (page) => {
      await page.getByRole('region', { name: 'Lịch tuần' }).getByRole('button').first().click();
    },
    visible: (page) => page.getByRole('dialog').filter({ hasText: 'Chi tiết sự kiện' }),
  },
  {
    name: 'create-dialog',
    stem: 'calendar',
    open: async (page) => {
      await page.getByRole('button', { name: 'Tạo sự kiện' }).click();
    },
    visible: (page) => page.getByRole('dialog', { name: 'Tạo sự kiện' }),
  },
  {
    name: 'month',
    stem: 'calendar',
    open: async (page) => {
      await page.getByRole('tablist', { name: 'Chế độ xem' }).getByRole('tab', { name: 'Tháng' }).click();
    },
    visible: (page) => page.getByRole('region', { name: 'Lịch tháng' }),
  },
  {
    name: 'list',
    stem: 'calendar',
    open: async (page) => {
      await page.getByRole('tablist', { name: 'Chế độ xem' }).getByRole('tab', { name: 'Danh sách' }).click();
    },
    visible: (page) => page.getByRole('heading', { level: 3, name: 'Thứ Hai, 14/12/2026' }),
  },
  {
    name: 'free-slots',
    stem: 'calendar',
    onlyProject: 'desktop',
    open: async (page) => {
      await page.getByRole('switch', { name: 'Hiện giờ trống' }).click();
    },
    visible: (page) => page.getByText('Trống 12:00–13:30').first(),
  },
  {
    name: 'approve-error',
    stem: 'approval-detail',
    open: async (page) => {
      await page.getByRole('button', { name: 'Duyệt', exact: true }).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Duyệt đề nghị', exact: true }).click();
    },
    visible: (page) => page.getByText('Nhập lý do duyệt ngoài chính sách').first(),
  },
];

test.describe('lớp nổi và chế độ Bảng', () => {
  for (const scene of SCENES) {
    for (const theme of THEMES) {
      test(`${scene.stem} · ${scene.name} · ${theme}`, async ({ page }, testInfo) => {
        test.skip(!!scene.onlyProject && testInfo.project.name !== scene.onlyProject, `chỉ ${scene.onlyProject}`);
        await gotoPattern(page, scene.stem, { theme });
        await scene.open(page);
        await expect(scene.visible(page)).toBeVisible();

        const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
        const summary = results.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          targets: v.nodes.map((n) => n.target.join(' ')),
        }));
        expect(summary, `axe khi mở ${scene.name} (${scene.stem}, ${theme})`).toEqual([]);

        await page.screenshot({
          path: screenshotPath(testInfo, SYSTEM, theme, 'compact', `patterns/${scene.stem}--${scene.name}`),
          fullPage: true,
          animations: 'disabled',
        });
      });
    }
  }
});
