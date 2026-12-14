import { intlLocale } from '@core/i18n/locale';

const vndFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat(intlLocale);

const percentFormatter = new Intl.NumberFormat(intlLocale, {
  style: 'percent',
  maximumFractionDigits: 1,
  signDisplay: 'auto',
});

const signedPercentFormatter = new Intl.NumberFormat(intlLocale, {
  style: 'percent',
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

const dateFormatter = new Intl.DateTimeFormat(intlLocale, {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const timeFormatter = new Intl.DateTimeFormat(intlLocale, {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Chuyển Date hoặc chuỗi ngày/giờ sang Date (chuỗi YYYY-MM-DD tính theo giờ địa phương). */
export function parseLocalDate(value: Date | string): Date {
  if (value instanceof Date) return value;
  const dateOnly = DATE_ONLY_RE.exec(value);
  if (dateOnly) {
    return new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
  }
  return new Date(value);
}

/** Định dạng số tiền Việt Nam đồng theo chuẩn vi-VN (ví dụ: 1.234.567 ₫). */
export function formatVnd(amount: number): string {
  return vndFormatter.format(amount);
}

/** Định dạng số nguyên hoặc thập phân theo locale đã cài (ví dụ: 1.234 hoặc 1,234). */
export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

/** Định dạng tỷ lệ phần trăm theo locale đã cài, tối đa 1 chữ số thập phân. */
export function formatPercent(ratio: number, options?: { signed?: boolean }): string {
  return options?.signed ? signedPercentFormatter.format(ratio) : percentFormatter.format(ratio);
}

/** Định dạng ngày theo locale đã cài (chuỗi YYYY-MM-DD tính theo giờ địa phương). */
export function formatDate(value: Date | string): string {
  return dateFormatter.format(parseLocalDate(value));
}

/** Định dạng ngày và giờ 24h theo locale đã cài. */
export function formatDateTime(value: Date | string): string {
  const date = parseLocalDate(value);
  return `${dateFormatter.format(date)} ${timeFormatter.format(date)}`;
}

/** Định dạng giờ phút 24h theo locale đã cài (ví dụ: 09:05). */
export function formatTime(value: Date | string): string {
  return timeFormatter.format(parseLocalDate(value));
}
