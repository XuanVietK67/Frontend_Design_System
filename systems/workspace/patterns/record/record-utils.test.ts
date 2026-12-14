import { describe, expect, it } from 'vitest';
import { isValidPhone, sortCustomers, type Customer } from './record-utils';

const c = (id: string, name: string, revenue: number, createdAt: string) =>
  ({ id, name, revenue, createdAt }) as Customer;

const ROWS: Customer[] = [
  c('1', 'Đông Á Logistics', 5_000_000, '2026-11-20'),
  c('2', 'An Phát', 12_000_000, '2026-12-01'),
  c('3', 'Bình Minh', 800_000, '2026-10-05'),
  c('4', 'Ánh Dương', 11_999_999, '2026-12-10'),
];

const ids = (rows: Customer[]) => rows.map((r) => r.id);

describe('isValidPhone', () => {
  it('10 chữ số bắt đầu bằng 0', () => {
    expect(isValidPhone('0912345678')).toBe(true);
  });

  it('bỏ khoảng trắng trước khi kiểm', () => {
    expect(isValidPhone('0912 345 678')).toBe(true);
  });

  it('sai: thiếu số 0 đầu, thừa số, không phải số', () => {
    expect(isValidPhone('912345678')).toBe(false);
    expect(isValidPhone('09123456789')).toBe(false);
    expect(isValidPhone('abc')).toBe(false);
  });
});

describe('sortCustomers', () => {
  it('name asc theo compareVi (tiếng Việt)', () => {
    expect(ids(sortCustomers(ROWS, 'name', 'asc'))).toEqual(['2', '4', '3', '1']);
  });

  it('name desc', () => {
    expect(ids(sortCustomers(ROWS, 'name', 'desc'))).toEqual(['1', '3', '4', '2']);
  });

  it('revenue so theo số', () => {
    expect(ids(sortCustomers(ROWS, 'revenue', 'asc'))).toEqual(['3', '1', '4', '2']);
    expect(ids(sortCustomers(ROWS, 'revenue', 'desc'))).toEqual(['2', '4', '1', '3']);
  });

  it('createdAt theo ngày ISO', () => {
    expect(ids(sortCustomers(ROWS, 'createdAt', 'asc'))).toEqual(['3', '1', '2', '4']);
    expect(ids(sortCustomers(ROWS, 'createdAt', 'desc'))).toEqual(['4', '2', '1', '3']);
  });

  it('trả mảng mới, không đổi mảng vào', () => {
    const before = ids(ROWS);
    const out = sortCustomers(ROWS, 'name', 'asc');
    expect(out).not.toBe(ROWS);
    expect(ids(ROWS)).toEqual(before);
  });
});
