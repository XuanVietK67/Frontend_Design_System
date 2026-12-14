import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import {
  AXE_TAGS,
  LAYERS,
  LONG_CARD_TITLE,
  axeDisabledFor,
  gotoSystemPage,
  isDesktop,
  screenshotPath,
  type Theme,
} from './helpers';

const SYSTEM = 'friendly';

// E2E chạy với locale đã cài `vi-VN`: ngày "14/01/2027", số "4,86".
const goto = (page: Page, pageId: string, theme: Theme = 'light') =>
  gotoSystemPage(page, SYSTEM, pageId, theme, 'compact');

const desktopOnly = () => {
  test.skip(!isDesktop(test.info()), 'bàn phím chỉ kiểm ở desktop');
};

// ---------------------------------------------------------------------------
// Carousel
// ---------------------------------------------------------------------------

test.describe('Carousel "Ảnh chỗ ở"', () => {
  const gallery = (page: Page) => page.getByRole('region', { name: 'Ảnh chỗ ở' });
  const frame = (page: Page) => gallery(page).locator('[tabindex="0"]').first();

  async function expectItemInFrame(page: Page, n: number) {
    const item = gallery(page).getByRole('group', { name: `${n} / 5` });
    await expect
      .poll(async () => {
        const [i, f] = await Promise.all([item.boundingBox(), frame(page).boundingBox()]);
        if (!i || !f) return false;
        return i.x >= f.x - 2 && i.x + i.width <= f.x + f.width + 2;
      })
      .toBe(true);
  }

  test('bàn phím: Tab tới khung, ArrowRight, End, Home', async ({ page }) => {
    desktopOnly();
    await goto(page, 'ui/carousel');
    const g = gallery(page);
    await expect(g.getByText('1 / 5')).toBeVisible();

    await page.locator('main h1').first().evaluate((el) => {
      el.setAttribute('tabindex', '-1');
      (el as HTMLElement).focus();
    });
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      if (await frame(page).evaluate((el) => el === document.activeElement)) break;
    }
    await expect(frame(page)).toBeFocused();

    await page.keyboard.press('ArrowRight');
    await expect(g.getByText('2 / 5')).toBeVisible();
    await expectItemInFrame(page, 2);

    await g.getByRole('button', { name: 'Sau' }).click();
    await expect(g.getByText('3 / 5')).toBeVisible();

    await frame(page).focus();
    await page.keyboard.press('End');
    await expect(g.getByText('5 / 5')).toBeVisible();
    await expect(g.getByRole('button', { name: 'Sau' })).toBeDisabled();

    await page.keyboard.press('Home');
    await expect(g.getByText('1 / 5')).toBeVisible();
    await expect(g.getByRole('button', { name: 'Trước' })).toBeDisabled();
  });

  test('nút "Sau" và "Trước" chạy ở cả mobile và desktop', async ({ page }) => {
    await goto(page, 'ui/carousel');
    const g = gallery(page);
    await expect(g.getByRole('button', { name: 'Trước' })).toBeDisabled();
    await g.getByRole('button', { name: 'Sau' }).click();
    await expect(g.getByText('2 / 5')).toBeVisible();
    await g.getByRole('button', { name: 'Trước' }).click();
    await expect(g.getByText('1 / 5')).toBeVisible();
  });
});

// ---------------------------------------------------------------------------
// DatePicker, DateRangePicker
// ---------------------------------------------------------------------------

test.describe('DatePicker', () => {
  const trigger = (page: Page) => page.getByRole('button', { name: /Ngày nhận phòng/ });
  const dialog = (page: Page) => page.getByRole('dialog', { name: 'Chọn ngày' });
  const day = (scope: Locator, iso: string) => scope.locator(`[data-day="${iso}"] button`);

  test('Enter mở, ArrowRight + Enter chọn 14/01/2027, đóng, focus về trigger', async ({ page }) => {
    desktopOnly();
    await goto(page, 'ui/date-picker');
    await expect(trigger(page)).toContainText('13/01/2027');
    await trigger(page).focus();
    await page.keyboard.press('Enter');
    const d = dialog(page);
    await expect(d).toBeVisible();
    await expect(d.locator('button:focus')).toHaveCount(1);
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    await expect(d).toBeHidden();
    await expect(trigger(page)).toContainText('14/01/2027');
    await expect(trigger(page)).toBeFocused();
  });

  test('ngày 04/01/2027 disabled; Esc đóng và trả focus về trigger', async ({ page }) => {
    desktopOnly();
    await goto(page, 'ui/date-picker');
    await trigger(page).focus();
    await page.keyboard.press('Enter');
    const d = dialog(page);
    await expect(d).toBeVisible();
    await expect(day(d, '2027-01-04')).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(d).toBeHidden();
    await expect(trigger(page)).toBeFocused();
  });

  test('DateRangePicker: chọn 20 và 22/01/2027 thì trigger hiện khoảng mới và popover đóng', async ({ page }) => {
    await goto(page, 'ui/date-picker');
    const range = page.getByRole('button', { name: /Ngày ở/ });
    await expect(range).toContainText('12/01/2027');
    await range.click();
    const d = dialog(page);
    await expect(d).toBeVisible();
    await day(d, '2027-01-20').click();
    await day(d, '2027-01-22').click();
    await expect(d).toBeHidden();
    await expect(range).toContainText('20/01/2027');
    await expect(range).toContainText('22/01/2027');
    await expect(range).not.toContainText('12/01/2027');
  });
});

// ---------------------------------------------------------------------------
// QuantityPicker
// ---------------------------------------------------------------------------

test('QuantityPicker: "Người lớn" Tăng → 3; "Trẻ em" Giảm disabled ở min', async ({ page }) => {
  await goto(page, 'ui/quantity-picker');
  const adults = page.getByRole('group', { name: 'Người lớn' });
  await adults.getByRole('button', { name: 'Tăng' }).click();
  await expect(adults.locator('[aria-live="polite"]')).toHaveText('3');
  const kids = page.getByRole('group', { name: 'Trẻ em' });
  await expect(kids.getByRole('button', { name: 'Giảm' })).toBeDisabled();
});

// ---------------------------------------------------------------------------
// Chip
// ---------------------------------------------------------------------------

test.describe('Chip', () => {
  test('multiple: Space đổi aria-pressed, mũi tên chuyển focus trong nhóm', async ({ page }) => {
    desktopOnly();
    await goto(page, 'ui/chip');
    const group = page.getByRole('toolbar', { name: 'Tiện nghi' });
    const pool = group.getByRole('button', { name: 'Bể bơi' });
    await pool.focus();
    const before = await pool.getAttribute('aria-pressed');
    await page.keyboard.press('Space');
    await expect(pool).not.toHaveAttribute('aria-pressed', before ?? 'false');
    await page.keyboard.press('ArrowRight');
    await expect(group.getByRole('button', { name: 'Chỗ đỗ xe' })).toBeFocused();
  });

  test('single: "Nhà riêng" chọn bằng Space, Space lần nữa vẫn chọn', async ({ page }) => {
    desktopOnly();
    await goto(page, 'ui/chip');
    const radio = page.getByRole('radio', { name: 'Nhà riêng' });
    await radio.focus();
    await page.keyboard.press('Space');
    await expect(radio).toHaveAttribute('aria-checked', 'true');
    await page.keyboard.press('Space');
    await expect(radio).toHaveAttribute('aria-checked', 'true');
  });
});

// ---------------------------------------------------------------------------
// Rating, Steps, Progress
// ---------------------------------------------------------------------------

test('Rating: ArrowRight từ "4 sao" chọn "5 sao"; trang có "4,86" và "128 đánh giá"', async ({ page }) => {
  desktopOnly();
  await goto(page, 'ui/rating');
  await expect(page.getByText('4,86').first()).toBeVisible();
  await expect(page.getByText(/128 đánh giá/).first()).toBeVisible();
  const group = page.getByRole('radiogroup', { name: 'Bạn thấy chuyến đi thế nào?' });
  const four = group.getByRole('radio', { name: '4 sao', exact: true });
  const five = group.getByRole('radio', { name: '5 sao', exact: true });
  await four.focus();
  // Radix RovingFocus dời focus trong setTimeout: giữ phím tới khi focus sang "5 sao".
  await page.keyboard.down('ArrowRight');
  await expect(five).toBeFocused();
  await page.keyboard.up('ArrowRight');
  await expect(five).toBeChecked();
});

test('Steps: "Thông tin khách" có aria-current="step"', async ({ page }) => {
  await goto(page, 'ui/steps');
  const nav = page.getByRole('navigation', { name: 'Các bước đặt chỗ' });
  await expect(nav.locator('li:has([aria-current="step"]), li[aria-current="step"]')).toContainText('Thông tin khách');
});

test('Progress: "Hoàn thành hồ sơ" aria-valuenow=60', async ({ page }) => {
  await goto(page, 'ui/progress');
  await expect(page.getByRole('progressbar', { name: 'Hoàn thành hồ sơ' })).toHaveAttribute('aria-valuenow', '60');
});

// ---------------------------------------------------------------------------
// ImageCard
// ---------------------------------------------------------------------------

test.describe('ImageCard', () => {
  test('link tên có href; nút yêu thích đổi aria-pressed', async ({ page }) => {
    await goto(page, 'ui/image-card');
    await expect(page.getByRole('link', { name: 'Nhà gỗ ven hồ Tuyền Lâm' }).first()).toHaveAttribute('href', /.+/);
    const fav = page.getByRole('button', { name: 'Lưu Nhà gỗ ven hồ Tuyền Lâm vào yêu thích' });
    const before = await fav.getAttribute('aria-pressed');
    await fav.click();
    await expect(fav).not.toHaveAttribute('aria-pressed', before ?? 'false');
  });

  test('LONG_CARD_TITLE không bị cắt', async ({ page }) => {
    await goto(page, 'ui/image-card');
    const link = page.getByRole('link', { name: LONG_CARD_TITLE }).first();
    await expect(link).toBeVisible();
    const r = await link.evaluate((el) => {
      // Khối chứa gần nhất không phải inline: tiêu đề phải xuống dòng, không cắt gọn.
      let node: HTMLElement | null = el as HTMLElement;
      while (node && getComputedStyle(node).display === 'inline') node = node.parentElement;
      const s = getComputedStyle(node!);
      return {
        scroll: node!.scrollWidth,
        client: node!.clientWidth,
        ellipsis: s.textOverflow === 'ellipsis',
        clamp: s.getPropertyValue('-webkit-line-clamp'),
      };
    });
    expect(r.scroll).toBeLessThanOrEqual(r.client);
    expect(r.ellipsis).toBe(false);
    expect(['', 'none']).toContain(r.clamp);
  });
});

// ---------------------------------------------------------------------------
// BottomSheet
// ---------------------------------------------------------------------------

test('BottomSheet: "Bộ lọc" mở dialog sát đáy viewport, Esc đóng, focus về nút mở', async ({ page }) => {
  await goto(page, 'ui/bottom-sheet');
  const opener = page.getByRole('button', { name: 'Bộ lọc' });
  await opener.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Bộ lọc' });
  await expect(dialog).toBeVisible();
  await expect
    .poll(async () => {
      const box = await dialog.boundingBox();
      const vh = page.viewportSize()!.height;
      return box ? Math.abs(box.y + box.height - vh) : Infinity;
    })
    .toBeLessThanOrEqual(1);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

// ---------------------------------------------------------------------------
// Vùng chạm ≥ 44px trên mobile (DS-FR-01)
// ---------------------------------------------------------------------------

test.describe('vùng chạm (mobile)', () => {
  for (const pageId of ['ui/button', 'ui/icon-button', 'ui/chip', 'ui/quantity-picker', 'ui/carousel']) {
    test(`${pageId}: mọi button nhìn thấy cao ≥ 44px`, async ({ page }) => {
      test.skip(isDesktop(test.info()), 'chỉ kiểm ở mobile');
      await goto(page, pageId);
      const small = await page.evaluate(() =>
        Array.from(document.querySelectorAll('main button'))
          .map((el) => ({ el, rect: el.getBoundingClientRect() }))
          .filter(({ rect }) => rect.width > 0 && rect.height > 0 && rect.height < 43.9)
          .map(({ el, rect }) => `${el.getAttribute('aria-label') ?? el.textContent?.trim()} (${Math.round(rect.height)}px)`),
      );
      expect(small, `${pageId}: button thấp hơn 44px`).toEqual([]);
    });
  }
});

// ---------------------------------------------------------------------------
// Lớp nổi đang mở: axe 0 vi phạm + ảnh `<page>--open.png` (desktop và mobile theo project)
// ---------------------------------------------------------------------------

test.describe('lớp nổi đang mở', () => {
  const themes: Theme[] = ['light', 'dark'];
  for (const layer of LAYERS) {
    for (const theme of themes) {
      test(`${layer.name} · ${theme}`, async ({ page }, testInfo) => {
        test.skip(
          layer.name === 'Tooltip' && testInfo.project.name.includes('mobile'),
          'Tooltip mở khi hover/focus, không phải mẫu tương tác chạm',
        );
        await goto(page, layer.pageId, theme);
        await layer.open(page);
        await expect(layer.layer(page)).toBeVisible();

        const axe = new AxeBuilder({ page }).withTags(AXE_TAGS);
        const disabled = axeDisabledFor(layer.name);
        if (disabled.length > 0) axe.disableRules(disabled);
        const results = await axe.analyze();
        const summary = results.violations.map((v) => ({
          id: v.id,
          impact: v.impact,
          targets: v.nodes.map((n) => n.target.join(' ')),
        }));
        expect(summary, `axe khi mở ${layer.name} (${SYSTEM}, ${theme})`).toEqual([]);

        await page.screenshot({
          path: screenshotPath(testInfo, SYSTEM, theme, 'compact', layer.shot),
          fullPage: true,
          animations: 'disabled',
        });
      });
    }
  }
});
