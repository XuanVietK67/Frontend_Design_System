import type { LucideIcon } from 'lucide-react';
import { formatDate, parseLocalDate } from '@core/lib/format';

export type CategoryColor = 1 | 2 | 3 | 4 | 5 | 6;

export type CalendarView = 'week' | 'month' | 'list';

export interface CalendarDef {
  id: string;
  name: string;
  color: CategoryColor;
  icon: LucideIcon;
}

export interface CalendarEvent {
  id: string;
  title: string;
  calendarId: string;
  start: string;
  end: string;
  location?: string;
  attendees?: string[];
  description?: string;
}

export interface LayoutEvent {
  event: CalendarEvent;
  column: number;
  columns: number;
}

export interface FreeSlot {
  start: Date;
  end: Date;
}

export interface FreeSlotsOptions {
  from: number;
  to: number;
  minMinutes: number;
}

export const CATEGORY_CLASS: Record<
  CategoryColor,
  { swatch: string; surface: string; border: string; icon: string }
> = {
  1: {
    swatch: 'bg-category-1',
    surface: 'bg-category-1-surface',
    border: 'border-category-1',
    icon: 'text-category-1',
  },
  2: {
    swatch: 'bg-category-2',
    surface: 'bg-category-2-surface',
    border: 'border-category-2',
    icon: 'text-category-2',
  },
  3: {
    swatch: 'bg-category-3',
    surface: 'bg-category-3-surface',
    border: 'border-category-3',
    icon: 'text-category-3',
  },
  4: {
    swatch: 'bg-category-4',
    surface: 'bg-category-4-surface',
    border: 'border-category-4',
    icon: 'text-category-4',
  },
  5: {
    swatch: 'bg-category-5',
    surface: 'bg-category-5-surface',
    border: 'border-category-5',
    icon: 'text-category-5',
  },
  6: {
    swatch: 'bg-category-6',
    surface: 'bg-category-6-surface',
    border: 'border-category-6',
    icon: 'text-category-6',
  },
};

export const SHORT_WEEKDAY_LABEL = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] as const;

export const FULL_WEEKDAY_LABEL = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
] as const;

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function toDateInputValue(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatShortDayMonth(d: Date): string {
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}`;
}

export function formatWeekRange(anchor: Date): string {
  const days = weekDays(anchor);
  return `${formatDate(days[0])} – ${formatDate(days[6])}`;
}

export function formatMonthTitle(anchor: Date): string {
  return `Tháng ${anchor.getMonth() + 1}/${anchor.getFullYear()}`;
}

export function formatDayGroupHeading(d: Date): string {
  return `${FULL_WEEKDAY_LABEL[d.getDay()]}, ${formatDate(d)}`;
}

/** Thứ Hai 00:00 cùng tuần với ngày `d` (không đổi Date đầu vào). */
export function startOfWeek(d: Date): Date {
  const offset = (d.getDay() + 6) % 7;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - offset, 0, 0, 0, 0);
}

/** Cộng thêm `n` ngày vào `d` (không đổi Date đầu vào). */
export function addDays(d: Date, n: number): Date {
  return new Date(
    d.getFullYear(),
    d.getMonth(),
    d.getDate() + n,
    d.getHours(),
    d.getMinutes(),
    d.getSeconds(),
    d.getMilliseconds(),
  );
}

/** 7 ngày T2..CN của tuần chứa `d`. */
export function weekDays(d: Date): Date[] {
  const monday = startOfWeek(d);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/** Lưới các tuần T2..CN phủ trọn tháng của `d`. */
export function monthGrid(d: Date): Date[][] {
  const firstOfMonth = new Date(d.getFullYear(), d.getMonth(), 1);
  const lastOfMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0);
  const gridStart = startOfWeek(firstOfMonth);
  const gridEnd = addDays(startOfWeek(lastOfMonth), 6);

  const weeks: Date[][] = [];
  let cursor = gridStart;
  while (cursor.getTime() <= gridEnd.getTime()) {
    weeks.push(Array.from({ length: 7 }, (_, i) => addDays(cursor, i)));
    cursor = addDays(cursor, 7);
  }
  return weeks;
}

/** Lọc sự kiện bắt đầu trong ngày `day` và sắp tăng dần theo giờ bắt đầu. */
export function eventsOnDay(events: readonly CalendarEvent[], day: Date): CalendarEvent[] {
  return events
    .filter((event) => isSameDay(parseLocalDate(event.start), day))
    .sort((a, b) => {
      const startDiff =
        parseLocalDate(a.start).getTime() - parseLocalDate(b.start).getTime();
      if (startDiff !== 0) return startDiff;
      const endDiff =
        parseLocalDate(a.end).getTime() - parseLocalDate(b.end).getTime();
      if (endDiff !== 0) return endDiff;
      return a.id.localeCompare(b.id);
    });
}

/** Nhóm sự kiện chồng giờ và gán cột tham lam; chạm mép (`end == start`) không tính chồng. */
export function layoutDay(events: readonly CalendarEvent[]): LayoutEvent[] {
  if (events.length === 0) return [];

  const sorted = [...events]
    .map((event) => ({
      event,
      startMs: parseLocalDate(event.start).getTime(),
      endMs: parseLocalDate(event.end).getTime(),
    }))
    .sort((a, b) => {
      if (a.startMs !== b.startMs) return a.startMs - b.startMs;
      if (b.endMs !== a.endMs) return b.endMs - a.endMs;
      return a.event.id.localeCompare(b.event.id);
    });

  const clusters: (typeof sorted)[] = [];
  let currentCluster: typeof sorted = [];
  let clusterEnd = -Infinity;

  for (const item of sorted) {
    if (currentCluster.length === 0 || item.startMs < clusterEnd) {
      currentCluster.push(item);
      if (item.endMs > clusterEnd) clusterEnd = item.endMs;
    } else {
      clusters.push(currentCluster);
      currentCluster = [item];
      clusterEnd = item.endMs;
    }
  }
  if (currentCluster.length > 0) clusters.push(currentCluster);

  const placed: LayoutEvent[] = [];
  for (const cluster of clusters) {
    const colEnds: number[] = [];
    const assigned: { event: CalendarEvent; column: number }[] = [];

    for (const item of cluster) {
      let col = colEnds.findIndex((endMs) => endMs <= item.startMs);
      if (col === -1) {
        col = colEnds.length;
        colEnds.push(item.endMs);
      } else {
        colEnds[col] = item.endMs;
      }
      assigned.push({ event: item.event, column: col });
    }

    const totalCols = colEnds.length;
    for (const entry of assigned) {
      placed.push({ event: entry.event, column: entry.column, columns: totalCols });
    }
  }

  return placed;
}

/** Tính các khoảng trống trong khung giờ làm của ngày `day`. */
export function freeSlots(
  events: readonly CalendarEvent[],
  day: Date,
  options: FreeSlotsOptions = { from: 8, to: 17, minMinutes: 30 },
): FreeSlot[] {
  const winStart = new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    options.from,
    0,
    0,
    0,
  ).getTime();
  const winEnd = new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate(),
    options.to,
    0,
    0,
    0,
  ).getTime();
  if (winEnd <= winStart) return [];

  const intervals: { start: number; end: number }[] = [];
  for (const event of events) {
    const startMs = Math.max(parseLocalDate(event.start).getTime(), winStart);
    const endMs = Math.min(parseLocalDate(event.end).getTime(), winEnd);
    if (startMs < endMs) {
      intervals.push({ start: startMs, end: endMs });
    }
  }

  intervals.sort((a, b) => a.start - b.start);

  const merged: { start: number; end: number }[] = [];
  for (const interval of intervals) {
    const last = merged.at(-1);
    if (!last || interval.start > last.end) {
      merged.push({ ...interval });
    } else if (interval.end > last.end) {
      last.end = interval.end;
    }
  }

  const minMs = options.minMinutes * 60_000;
  const slots: FreeSlot[] = [];
  let cursor = winStart;

  for (const busy of merged) {
    if (busy.start - cursor >= minMs) {
      slots.push({ start: new Date(cursor), end: new Date(busy.start) });
    }
    if (busy.end > cursor) cursor = busy.end;
  }

  if (winEnd - cursor >= minMs) {
    slots.push({ start: new Date(cursor), end: new Date(winEnd) });
  }

  return slots;
}
