import { expect, test, type Page } from '@playwright/test';
// Page dùng cho kiểu của conversationHeading.
import {
  expectNoAxeViolations,
  expectNoPageScroll,
  gotoPattern,
  isDesktop,
  isMobile,
  screenshotPath,
  type Theme,
} from './helpers';

const THEMES: Theme[] = ['light', 'dark'];

const conversationHeading = (page: Page) => page.getByRole('heading', { level: 2 }).nth(1);

test.describe('inbox (desktop)', () => {
  test.beforeEach(() => {
    test.skip(!isDesktop(test.info()), 'chỉ desktop');
  });

  test('ba cột cùng hiện: danh sách, hội thoại, ngữ cảnh khách hàng', async ({ page }) => {
    await gotoPattern(page, 'inbox');
    await expect(page.getByRole('heading', { level: 1, name: 'Hộp thư' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Danh sách hội thoại' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Ngữ cảnh khách hàng' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(3);
    await expect(page.getByRole('region', { name: 'Nội dung hội thoại' })).toBeVisible();
  });

  test('j chọn hội thoại sau và đưa focus tới mục đó, k quay lại', async ({ page }) => {
    await gotoPattern(page, 'inbox');
    const list = page.locator('section').filter({ has: page.getByRole('heading', { level: 2, name: 'Danh sách hội thoại' }) });
    const buttons = list.getByRole('list').getByRole('button');
    await expect(buttons.first()).toHaveAttribute('aria-current', 'true');
    const firstSubject = await conversationHeading(page).textContent();

    await buttons.first().focus();
    await page.keyboard.press('j');
    await expect(buttons.nth(1)).toHaveAttribute('aria-current', 'true');
    await expect(buttons.nth(1)).toBeFocused();
    await expect(conversationHeading(page)).not.toHaveText(firstSubject ?? '');

    await page.keyboard.press('k');
    await expect(buttons.first()).toHaveAttribute('aria-current', 'true');
    await expect(buttons.first()).toBeFocused();
    await expect(conversationHeading(page)).toHaveText(firstSubject ?? '');
  });

  test('focus ở body: j không đổi lựa chọn', async ({ page }) => {
    await gotoPattern(page, 'inbox');
    const list = page.locator('section').filter({ has: page.getByRole('heading', { level: 2, name: 'Danh sách hội thoại' }) });
    const buttons = list.getByRole('list').getByRole('button');
    await expect(buttons.first()).toHaveAttribute('aria-current', 'true');
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press('j');
    await expect(buttons.first()).toHaveAttribute('aria-current', 'true');
    await expect(buttons.nth(1)).not.toHaveAttribute('aria-current', 'true');
  });

  test('? mở "Phím tắt"; Esc đóng và trả focus về phần tử trước', async ({ page }) => {
    await gotoPattern(page, 'inbox');
    const list = page.locator('section').filter({ has: page.getByRole('heading', { level: 2, name: 'Danh sách hội thoại' }) });
    const first = list.getByRole('list').getByRole('button').first();
    await first.focus();
    await page.keyboard.press('?');
    const dialog = page.getByRole('dialog', { name: 'Phím tắt' });
    await expect(dialog).toBeVisible();
    for (const text of ['Hội thoại sau', 'Hội thoại trước', 'Trả lời', 'Ghi chú nội bộ', 'Phân công', 'Đóng hội thoại', 'Gửi']) {
      await expect(dialog.getByText(text, { exact: true }).first()).toBeVisible();
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(first).toBeFocused();
  });

  test('nút "Phím tắt" mở hộp thoại bằng chuột', async ({ page }) => {
    await gotoPattern(page, 'inbox');
    await page.getByRole('button', { name: 'Phím tắt' }).click();
    await expect(page.getByRole('dialog', { name: 'Phím tắt' })).toBeVisible();
  });

  test('r focus ô trả lời; gõ "j" chỉ vào ô; Ctrl+Enter rỗng báo lỗi; gõ rồi gửi thêm tin và toast', async ({ page }) => {
    await gotoPattern(page, 'inbox');
    const list = page.locator('section').filter({ has: page.getByRole('heading', { level: 2, name: 'Danh sách hội thoại' }) });
    await list.getByRole('list').getByRole('button').first().focus();
    const subject = await conversationHeading(page).textContent();

    await page.keyboard.press('r');
    const box = page.getByRole('textbox', { name: 'Nội dung trả lời' });
    await expect(box).toBeFocused();
    await page.keyboard.type('j');
    await expect(box).toHaveValue('j');
    await expect(conversationHeading(page)).toHaveText(subject ?? '');

    await box.fill('');
    await page.keyboard.press('Control+Enter');
    await expect(page.getByText('Nhập nội dung trước khi gửi')).toBeVisible();
    await expect(box).toHaveAttribute('aria-invalid', 'true');
    await expect(box).toBeFocused();

    const messages = page.getByRole('region', { name: 'Nội dung hội thoại' }).getByRole('listitem');
    const before = await messages.count();
    await box.fill('Cảm ơn anh chị, chúng tôi sẽ xử lý trong hôm nay.');
    await page.keyboard.press('Control+Enter');
    await expect(messages).toHaveCount(before + 1);
    await expect(messages.last()).toContainText('Cảm ơn anh chị, chúng tôi sẽ xử lý trong hôm nay.');
    await expect(page.getByText('Đã gửi trả lời').first()).toBeVisible();
    await expect(box).toHaveValue('');
  });

  test('n chuyển sang ghi chú nội bộ; lưu thì luồng có mục "Ghi chú nội bộ"', async ({ page }) => {
    await gotoPattern(page, 'inbox');
    const list = page.locator('section').filter({ has: page.getByRole('heading', { level: 2, name: 'Danh sách hội thoại' }) });
    await list.getByRole('list').getByRole('button').first().focus();
    await page.keyboard.press('n');
    await expect(page.getByRole('tablist', { name: 'Loại tin' }).getByRole('tab', { name: 'Ghi chú nội bộ' })).toHaveAttribute('aria-selected', 'true');
    const box = page.getByRole('textbox', { name: 'Nội dung ghi chú' });
    await expect(box).toBeFocused();
    await expect(page.getByText('Chỉ người trong nhóm thấy ghi chú này')).toBeVisible();

    const messages = page.getByRole('region', { name: 'Nội dung hội thoại' }).getByRole('listitem');
    const before = await messages.count();
    await box.fill('Khách cần hóa đơn VAT, nhắc kế toán.');
    await page.getByRole('button', { name: 'Lưu ghi chú' }).click();
    await expect(messages).toHaveCount(before + 1);
    await expect(messages.last()).toContainText('Ghi chú nội bộ');
    await expect(messages.last()).toContainText('Khách cần hóa đơn VAT, nhắc kế toán.');
    await expect(page.getByText('Đã lưu ghi chú').first()).toBeVisible();
  });

  test('"Mở rộng khung soạn" làm ô nhập cao hơn và đặt aria-expanded', async ({ page }) => {
    await gotoPattern(page, 'inbox');
    const box = page.getByRole('textbox', { name: 'Nội dung trả lời' });
    const small = (await box.boundingBox())!.height;
    const toggle = page.getByRole('button', { name: 'Mở rộng khung soạn' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    const collapse = page.getByRole('button', { name: 'Thu gọn khung soạn' });
    await expect(collapse).toHaveAttribute('aria-expanded', 'true');
    const big = (await box.boundingBox())!.height;
    expect(big).toBeGreaterThanOrEqual(small * 2);
  });

  test('a mở menu phân công; chọn nhân viên đổi nhãn nút và báo toast', async ({ page }) => {
    await gotoPattern(page, 'inbox');
    const list = page.locator('section').filter({ has: page.getByRole('heading', { level: 2, name: 'Danh sách hội thoại' }) });
    await list.getByRole('list').getByRole('button').first().focus();
    await page.keyboard.press('a');
    const options = page.getByRole('menuitemradio').filter({ hasNotText: 'Chưa phân công' });
    await expect(options.first()).toBeVisible();
    const staff = ((await options.last().textContent()) ?? '').trim();
    await options.last().click();
    await expect(page.getByRole('button', { name: `Phân công: ${staff}` })).toBeVisible();
    await expect(page.getByText(/Đã phân công HT-\d+ cho /).first()).toBeVisible();
  });

  test('e đóng hội thoại: mục rời danh sách, toast; "Hoàn tác" đưa trở lại', async ({ page }) => {
    await gotoPattern(page, 'inbox');
    const list = page.locator('section').filter({ has: page.getByRole('heading', { level: 2, name: 'Danh sách hội thoại' }) });
    const buttons = list.getByRole('list').getByRole('button');
    await buttons.first().focus();
    const count = await buttons.count();
    await page.keyboard.press('e');
    await expect(page.getByText(/Đã đóng HT-\d+/).first()).toBeVisible();
    await expect(buttons).toHaveCount(count - 1);
    await page.getByRole('button', { name: 'Hoàn tác' }).click();
    await expect(buttons).toHaveCount(count);
  });

  for (const theme of THEMES) {
    test(`ảnh hộp thư · ${theme}`, async ({ page }, testInfo) => {
      await gotoPattern(page, 'inbox', { theme });
      await expectNoAxeViolations(page, `inbox ${theme}`);
      await page.screenshot({
        path: screenshotPath(testInfo, 'workspace', theme, 'compact', 'patterns/inbox--three-columns'),
        fullPage: true,
        animations: 'disabled',
      });
    });
  }
});

test.describe('inbox (mobile 390)', () => {
  test.beforeEach(() => {
    test.skip(!isMobile(test.info()), 'chỉ mobile');
  });

  test('đi từng màn: danh sách → hội thoại → ngữ cảnh, quay lại đúng màn, focus h2', async ({ page }) => {
    await gotoPattern(page, 'inbox');
    await expectNoPageScroll(page);
    const listHeading = page.getByRole('heading', { level: 2, name: 'Danh sách hội thoại' });
    const contextHeading = page.getByRole('heading', { level: 2, name: 'Ngữ cảnh khách hàng' });
    await expect(listHeading).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(1);
    await expect(contextHeading).toBeHidden();

    await page.getByRole('list').getByRole('button').first().click();
    await expect(listHeading).toBeHidden();
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(1);
    const conversation = page.getByRole('heading', { level: 2 });
    await expect(conversation).toBeFocused();
    await expectNoPageScroll(page);

    await page.getByRole('button', { name: 'Ngữ cảnh khách hàng' }).click();
    await expect(contextHeading).toBeFocused();
    await expect(page.getByRole('heading', { level: 2 })).toHaveCount(1);

    await page.getByRole('button', { name: 'Quay lại hội thoại' }).click();
    await expect(contextHeading).toBeHidden();
    await expect(page.getByRole('heading', { level: 2 }).first()).toBeFocused();
    await expect(page.getByRole('heading', { level: 2, name: 'Danh sách hội thoại' })).toBeHidden();

    await page.getByRole('button', { name: 'Quay lại danh sách' }).click();
    await expect(listHeading).toBeVisible();
    await expect(listHeading).toBeFocused();
  });

  for (const theme of THEMES) {
    test(`ảnh ba màn · ${theme}`, async ({ page }, testInfo) => {
      await gotoPattern(page, 'inbox', { theme });
      const shot = async (name: string) => {
        await expectNoAxeViolations(page, `inbox mobile ${name} ${theme}`);
        await expectNoPageScroll(page);
        await page.screenshot({
          path: screenshotPath(testInfo, 'workspace', theme, 'compact', `patterns/inbox--mobile-${name}`),
          fullPage: true,
          animations: 'disabled',
        });
      };
      await shot('list');
      await page.getByRole('list').getByRole('button').first().click();
      await shot('conversation');
      await page.getByRole('button', { name: 'Ngữ cảnh khách hàng' }).click();
      await shot('context');
    });
  }
});
