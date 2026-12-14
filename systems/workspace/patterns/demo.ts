import type { ViewStatus } from './status';

export type DemoStatus = ViewStatus;

const VALID_STATUSES: ReadonlySet<string> = new Set<DemoStatus>([
  'ready',
  'loading',
  'empty',
  'error',
  'forbidden',
]);

/** Thời gian chờ giả lập khi bấm "Thử lại" trong demo (ms). */
export const DEMO_RETRY_MS = 600;

/** Đọc trạng thái demo từ tham số `?state=` của URL (giá trị lạ trả về `'ready'`). */
export function demoStatus(
  search: string = typeof window !== 'undefined' ? window.location.search : '',
): DemoStatus {
  const value = new URLSearchParams(search).get('state') ?? '';
  return VALID_STATUSES.has(value) ? (value as DemoStatus) : 'ready';
}

/** Đọc một tham số truy vấn từ URL hiện tại. */
export function demoParam(
  name: string,
  search: string = typeof window !== 'undefined' ? window.location.search : '',
): string | null {
  return new URLSearchParams(search).get(name);
}

/** Tạo URL trang demo thuộc system `workspace`, giữ nguyên `theme` và `density` hiện tại. */
export function demoHref(
  page: string,
  search: string = typeof window !== 'undefined' ? window.location.search : '',
  extra?: Record<string, string>,
): string {
  const current = new URLSearchParams(search);
  const theme = current.get('theme') === 'dark' ? 'dark' : 'light';
  const density = current.get('density') === 'comfortable' ? 'comfortable' : 'compact';

  const next = new URLSearchParams();
  next.set('system', 'workspace');
  next.set('theme', theme);
  next.set('density', density);
  next.set('page', page);
  if (extra) {
    for (const [key, value] of Object.entries(extra)) {
      next.set(key, value);
    }
  }
  return `/?${next.toString()}`;
}
