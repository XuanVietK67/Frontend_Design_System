import { expect, test } from '@playwright/test';
import { expectNoPageScroll, gotoPattern, isDesktop, isMobile } from './helpers';

const detailUrl = (id: string) => new RegExp(`page=patterns(%2F|/)approval-detail(&|$).*id=${id}|id=${id}.*page=patterns(%2F|/)approval-detail`);

test.describe('approval (desktop)', () => {
  test.beforeEach(() => {
    test.skip(!isDesktop(test.info()), 'chỉ desktop');
  });

  test('hàng đợi: tab "Chờ duyệt" chọn sẵn; link mã mở chi tiết với id', async ({ page }) => {
    await gotoPattern(page, 'approval-queue');
    await expect(page.getByRole('heading', { level: 1, name: 'Phê duyệt' })).toBeVisible();
    await expect(page.getByRole('tab', { name: /^Chờ duyệt \(\d+\)$/ })).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('table', { name: 'Danh sách đề nghị chi' })).toBeVisible();
    await page.getByRole('link', { name: 'DN-2031' }).click();
    await expect(page).toHaveURL(detailUrl('DN-2031'));
    await expect(page.getByRole('heading', { level: 1, name: 'Đề nghị chi DN-2031' })).toBeVisible();
  });

  test('chi tiết DN-2031: 3 điều kiện, đúng 1 "Không đạt"; lịch sử có time[datetime]', async ({ page }) => {
    await gotoPattern(page, 'approval-detail', { extra: { id: 'DN-2031' } });
    for (const label of ['Trong hạn mức bộ phận', 'Có chứng từ đính kèm', 'Gửi trong 30 ngày kể từ ngày chi']) {
      await expect(page.getByText(label, { exact: true })).toBeVisible();
    }
    await expect(page.getByText('Không đạt', { exact: true })).toHaveCount(1);
    await expect(page.getByText('Đạt', { exact: true })).toHaveCount(2);
    await expect(page.locator('ol time[datetime]').first()).toBeVisible();
  });

  test('duyệt DN-2031 ngoài chính sách: cần lý do; sau đó Badge, lịch sử, focus h1, link kế tiếp', async ({ page }) => {
    await gotoPattern(page, 'approval-detail', { extra: { id: 'DN-2031' } });
    await page.getByRole('button', { name: 'Duyệt', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: /Duyệt đề nghị DN-2031/ });
    await expect(dialog).toBeVisible();

    await dialog.getByRole('button', { name: 'Duyệt đề nghị', exact: true }).click();
    await expect(dialog.getByText('Nhập lý do duyệt ngoài chính sách')).toBeVisible();

    const reason = 'Giám đốc đã đồng ý chi vượt hạn mức cho đợt khuyến mại cuối năm.';
    await dialog.getByLabel('Lý do duyệt ngoài chính sách').fill(reason);
    await dialog.getByRole('button', { name: 'Duyệt đề nghị', exact: true }).click();

    await expect(page.getByText('Đã duyệt DN-2031').first()).toBeVisible();
    await expect(page.getByText('Đã duyệt', { exact: true }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Duyệt', exact: true })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Từ chối', exact: true })).toHaveCount(0);
    await expect(page.locator('ol').filter({ has: page.locator('time') }).first().getByRole('listitem').first()).toContainText(reason);
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    await expect(page.getByRole('link', { name: 'Đề nghị chờ duyệt tiếp theo' })).toBeVisible();
  });

  test('duyệt DN-2032 đạt chính sách: ghi chú không bắt buộc, để trống vẫn duyệt được', async ({ page }) => {
    await gotoPattern(page, 'approval-detail', { extra: { id: 'DN-2032' } });
    await expect(page.getByText('Không đạt', { exact: true })).toHaveCount(0);
    await page.getByRole('button', { name: 'Duyệt', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: /Duyệt đề nghị DN-2032/ });
    await expect(dialog.getByLabel('Ghi chú (không bắt buộc)')).toBeVisible();
    await dialog.getByRole('button', { name: 'Duyệt đề nghị', exact: true }).click();
    await expect(page.getByText('Đã duyệt DN-2032').first()).toBeVisible();
  });

  test('từ chối DN-2032: bắt buộc lý do, rồi toast "Đã từ chối DN-2032"', async ({ page }) => {
    await gotoPattern(page, 'approval-detail', { extra: { id: 'DN-2032' } });
    await page.getByRole('button', { name: 'Từ chối', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: /Từ chối đề nghị DN-2032/ });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Từ chối đề nghị', exact: true }).click();
    await expect(dialog.getByText('Nhập lý do từ chối')).toBeVisible();
    await dialog.getByLabel('Lý do từ chối').fill('Chứng từ chưa khớp với nội dung chi.');
    await dialog.getByRole('button', { name: 'Từ chối đề nghị', exact: true }).click();
    await expect(page.getByText('Đã từ chối DN-2032').first()).toBeVisible();
    await expect(page.getByText('Đã từ chối', { exact: true }).first()).toBeVisible();
  });
});

test.describe('approval (mobile 390)', () => {
  test.beforeEach(() => {
    test.skip(!isMobile(test.info()), 'chỉ mobile');
  });

  test('hàng đợi và chi tiết không cuộn ngang trang', async ({ page }) => {
    await gotoPattern(page, 'approval-queue');
    await expectNoPageScroll(page);
    await gotoPattern(page, 'approval-detail', { extra: { id: 'DN-2031' } });
    await expectNoPageScroll(page);
  });
});
