import { expect, test, type Page } from '@playwright/test';
import { expectNoPageScroll, gotoPattern, isDesktop, isMobile } from './helpers';

const WEEK = '14/12/2026 – 20/12/2026';
const NEXT_WEEK = '21/12/2026 – 27/12/2026';

const viewTab = (page: Page, name: string) => page.getByRole('tablist', { name: 'Chế độ xem' }).getByRole('tab', { name });
const weekEvents = (page: Page) => page.getByRole('region', { name: 'Lịch tuần' }).getByRole('button');

test.describe('calendar (desktop)', () => {
  test.beforeEach(() => {
    test.skip(!isDesktop(test.info()), 'chỉ desktop');
  });

  test('điều hướng tuần: Tuần sau, Hôm nay', async ({ page }) => {
    await gotoPattern(page, 'calendar');
    await expect(page.getByRole('heading', { level: 1, name: 'Lịch' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: WEEK })).toBeVisible();
    await page.getByRole('button', { name: 'Tuần sau' }).click();
    await expect(page.getByRole('heading', { level: 2, name: NEXT_WEEK })).toBeVisible();
    await page.getByRole('button', { name: 'Hôm nay' }).click();
    await expect(page.getByRole('heading', { level: 2, name: WEEK })).toBeVisible();
  });

  test('đầu cột hôm nay có aria-current="date"', async ({ page }) => {
    await gotoPattern(page, 'calendar');
    const today = page.getByRole('region', { name: 'Lịch tuần' }).locator('[aria-current="date"]');
    await expect(today).toHaveCount(1);
    await expect(today).toContainText('14/12');
    await expect(today).toContainText('Hôm nay');
  });

  test('bỏ chọn lịch "Ca làm" ẩn sự kiện của lịch đó; chọn lại thì hiện', async ({ page }) => {
    await gotoPattern(page, 'calendar');
    const shift = page.getByRole('button', { name: /lịch Ca làm/ });
    await expect(shift.first()).toBeVisible();
    const checkbox = page.getByRole('group', { name: 'Lịch' }).getByRole('checkbox', { name: 'Ca làm' });
    await checkbox.uncheck();
    await expect(shift).toHaveCount(0);
    await checkbox.check();
    await expect(shift.first()).toBeVisible();
  });

  test('Enter mở chi tiết (Sheet); Esc đóng và trả focus về nút sự kiện', async ({ page }) => {
    await gotoPattern(page, 'calendar');
    const first = weekEvents(page).first();
    const name = (await first.getAttribute('aria-label')) ?? (await first.innerText());
    const title = name.split(',')[0].split('\n')[0].trim();
    await first.focus();
    await page.keyboard.press('Enter');
    const sheet = page.getByRole('dialog', { name: title });
    await expect(sheet).toBeVisible();
    await expect(sheet.getByText('Chi tiết sự kiện')).toBeVisible();
    await expect(sheet.getByText('Lịch', { exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
    await expect(first).toBeFocused();
  });

  test('"Hiện giờ trống" hiện khối "Trống 12:00–13:30"', async ({ page }) => {
    await gotoPattern(page, 'calendar');
    await expect(page.getByText('Trống 12:00–13:30')).toHaveCount(0);
    await page.getByRole('switch', { name: 'Hiện giờ trống' }).click();
    await expect(page.getByText('Trống 12:00–13:30').first()).toBeVisible();
  });

  test('chế độ Tháng (ArrowRight): h2, region, "+N sự kiện" chuyển về tuần', async ({ page }) => {
    await gotoPattern(page, 'calendar');
    await viewTab(page, 'Tuần').focus();
    await page.keyboard.press('ArrowRight');
    await expect(viewTab(page, 'Tháng')).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('heading', { level: 2, name: 'Tháng 12/2026' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Lịch tháng' })).toBeVisible();
    await page.getByRole('button', { name: /^\+\d+ sự kiện/ }).first().click();
    await expect(viewTab(page, 'Tuần')).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('region', { name: 'Lịch tuần' })).toBeVisible();
  });

  test('chế độ Danh sách: nhóm theo ngày bằng h3', async ({ page }) => {
    await gotoPattern(page, 'calendar');
    await viewTab(page, 'Danh sách').click();
    await expect(page.getByRole('heading', { level: 3, name: 'Thứ Hai, 14/12/2026' })).toBeVisible();
  });

  test('tạo sự kiện: lỗi tiêu đề rỗng, giờ kết thúc sai, rồi lưu thành công', async ({ page }) => {
    await gotoPattern(page, 'calendar');
    await page.getByRole('button', { name: 'Tạo sự kiện' }).click();
    const dialog = page.getByRole('dialog', { name: 'Tạo sự kiện' });
    await expect(dialog).toBeVisible();
    const title = dialog.getByLabel('Tiêu đề');

    await dialog.getByRole('button', { name: 'Lưu sự kiện' }).click();
    await expect(dialog.getByText('Nhập tiêu đề sự kiện')).toBeVisible();
    await expect(title).toBeFocused();

    await title.fill('Họp kiểm thử giao diện');
    await dialog.getByLabel('Bắt đầu').fill('10:00');
    await dialog.getByLabel('Kết thúc').fill('09:00');
    await dialog.getByRole('button', { name: 'Lưu sự kiện' }).click();
    await expect(dialog.getByText('Giờ kết thúc phải sau giờ bắt đầu')).toBeVisible();

    await dialog.getByLabel('Kết thúc').fill('11:00');
    await dialog.getByRole('button', { name: 'Lưu sự kiện' }).click();
    await expect(page.getByText('Đã tạo sự kiện').first()).toBeVisible();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByRole('button', { name: /Họp kiểm thử giao diện/ })).toBeVisible();
  });

  test('xóa sự kiện: AlertDialog focus "Hủy", xác nhận thì nút biến mất và có toast', async ({ page }) => {
    await gotoPattern(page, 'calendar');
    const first = weekEvents(page).first();
    const name = (await first.getAttribute('aria-label')) ?? (await first.innerText());
    const title = name.split(',')[0].split('\n')[0].trim();
    await first.click();
    await page.getByRole('dialog', { name: title }).getByRole('button', { name: 'Xóa sự kiện' }).click();
    const confirm = page.getByRole('alertdialog');
    await expect(confirm).toBeVisible();
    await expect(confirm.getByText(`Xóa sự kiện ${title}?`)).toBeVisible();
    await expect(confirm.getByRole('button', { name: 'Hủy' })).toBeFocused();
    await confirm.getByRole('button', { name: 'Xóa sự kiện' }).click();
    await expect(page.getByText('Đã xóa sự kiện').first()).toBeVisible();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('heading', { level: 2, name: WEEK })).toBeFocused();
  });
});

test.describe('calendar (mobile 390)', () => {
  test.beforeEach(() => {
    test.skip(!isMobile(test.info()), 'chỉ mobile');
  });

  test('trang không cuộn ngang; lưới tuần cuộn trong khung', async ({ page }) => {
    await gotoPattern(page, 'calendar');
    await expectNoPageScroll(page);
    const size = await page
      .getByRole('region', { name: 'Lịch tuần' })
      .evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    expect(size.scroll).toBeGreaterThan(size.client);
  });
});
