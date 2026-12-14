const vndFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat('vi-VN');

const percentFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'percent',
  maximumFractionDigits: 1,
  signDisplay: 'auto',
});

const signedPercentFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'percent',
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
});

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const timeFormatter = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function toDate(value: Date | string): Date {
  if (value instanceof Date) return value;
  const match = DATE_ONLY_RE.exec(value);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  return new Date(value);
}

/** Định dạng số tiền Việt Nam đồng theo chuẩn vi-VN (ví dụ: 1.234.567 ₫). */
export function formatVnd(amount: number): string {
  return vndFormatter.format(amount);
}

/** Định dạng số nguyên hoặc thập phân theo chuẩn vi-VN (ví dụ: 1.234). */
export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

/** Định dạng tỷ lệ phần trăm theo chuẩn vi-VN, tối đa 1 chữ số thập phân. */
export function formatPercent(ratio: number, options?: { signed?: boolean }): string {
  return options?.signed ? signedPercentFormatter.format(ratio) : percentFormatter.format(ratio);
}

/** Định dạng ngày theo chuẩn dd/MM/yyyy của vi-VN (chuỗi YYYY-MM-DD tính theo giờ địa phương). */
export function formatDate(value: Date | string): string {
  return dateFormatter.format(toDate(value));
}

/** Định dạng ngày và giờ 24h theo chuẩn dd/MM/yyyy HH:mm của vi-VN. */
export function formatDateTime(value: Date | string): string {
  const date = toDate(value);
  return `${dateFormatter.format(date)} ${timeFormatter.format(date)}`;
}
