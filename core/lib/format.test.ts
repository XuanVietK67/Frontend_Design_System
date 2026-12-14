import { describe, expect, it } from 'vitest';
import { formatDate, formatDateTime, formatNumber, formatPercent, formatVnd } from './format';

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
