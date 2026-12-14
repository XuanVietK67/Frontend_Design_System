import { afterEach, describe, expect, it, vi } from 'vitest';
import { formatDate, formatDateTime, formatNumber, formatPercent, formatTime, formatVnd } from './format';

// Intl có thể dùng NBSP (160), NNBSP (8239) và dấu trừ U+2212 (8722); chuẩn hóa trước khi so.
const SPECIAL_SPACES = [160, 8239].map((c) => String.fromCharCode(c));
const MINUS = String.fromCharCode(8722);
const n = (s: string) => SPECIAL_SPACES.reduce((acc, sp) => acc.split(sp).join(' '), s).split(MINUS).join('-');

describe('formatVnd', () => {
  it('nhóm nghìn bằng dấu chấm, đuôi " ₫"', () => {
    expect(n(formatVnd(1234567))).toBe('1.234.567 ₫');
  });

  it('không', () => {
    expect(n(formatVnd(0))).toBe('0 ₫');
  });

  it('số âm', () => {
    expect(n(formatVnd(-1234))).toBe('-1.234 ₫');
  });
});

describe('formatNumber', () => {
  it('nhóm nghìn bằng dấu chấm', () => {
    expect(n(formatNumber(1234))).toBe('1.234');
  });
});

describe('formatPercent', () => {
  it('dấu phẩy thập phân', () => {
    expect(n(formatPercent(0.124))).toBe('12,4%');
  });

  it('signed: thêm dấu + cho số dương', () => {
    expect(n(formatPercent(0.124, { signed: true }))).toBe('+12,4%');
  });

  it('signed: số âm dùng "-" và bỏ phần lẻ 0', () => {
    expect(n(formatPercent(-0.05, { signed: true }))).toBe('-5%');
  });
});

describe('formatDate', () => {
  it('Date → dd/MM/yyyy', () => {
    expect(n(formatDate(new Date(2026, 11, 14)))).toBe('14/12/2026');
  });

  it('chuỗi YYYY-MM-DD theo giờ địa phương', () => {
    expect(n(formatDate('2026-12-14'))).toBe('14/12/2026');
  });
});

describe('formatDateTime', () => {
  it('dd/MM/yyyy HH:mm, 24 giờ', () => {
    expect(n(formatDateTime(new Date(2026, 11, 14, 9, 5)))).toBe('14/12/2026 09:05');
  });
});

describe('formatTime', () => {
  it('Date → HH:mm, 24 giờ', () => {
    expect(n(formatTime(new Date(2026, 11, 14, 9, 5)))).toBe('09:05');
  });

  it('chuỗi YYYY-MM-DDTHH:mm theo giờ địa phương', () => {
    expect(n(formatTime('2026-12-14T13:30'))).toBe('13:30');
  });

  it('nửa đêm là 00:00', () => {
    expect(n(formatTime(new Date(2026, 11, 14, 0, 0)))).toBe('00:00');
  });
});

describe('format theo locale en-US', () => {
  const loadEn = async () => {
    vi.resetModules();
    vi.doMock('@core/i18n/locale', () => ({ locale: 'en', intlLocale: 'en-US', messages: {} }));
    return import('./format');
  };

  afterEach(() => {
    vi.doUnmock('@core/i18n/locale');
    vi.resetModules();
  });

  it('formatNumber nhóm nghìn bằng dấu phẩy', async () => {
    const f = await loadEn();
    expect(n(f.formatNumber(1234))).toBe('1,234');
  });

  it('formatPercent dấu chấm thập phân, signed thêm +', async () => {
    const f = await loadEn();
    expect(n(f.formatPercent(0.125))).toBe('12.5%');
    expect(n(f.formatPercent(0.125, { signed: true }))).toBe('+12.5%');
  });

  it('formatDate MM/dd/yyyy', async () => {
    const f = await loadEn();
    expect(n(f.formatDate('2026-12-14'))).toBe('12/14/2026');
  });

  it('formatDateTime MM/dd/yyyy HH:mm, 24 giờ', async () => {
    const f = await loadEn();
    expect(n(f.formatDateTime(new Date(2026, 11, 14, 9, 5)))).toBe('12/14/2026 09:05');
  });

  it('formatVnd giữ vi-VN', async () => {
    const f = await loadEn();
    expect(n(f.formatVnd(1234567))).toBe('1.234.567 ₫');
  });
});
