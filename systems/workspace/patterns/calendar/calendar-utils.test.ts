import { describe, expect, it } from 'vitest';
import { eventsOnDay, freeSlots, layoutDay, monthGrid, startOfWeek, weekDays } from './calendar-utils';

type Ev = Parameters<typeof eventsOnDay>[0][number];
const ev = (id: string, start: string, end: string) =>
  ({ id, title: `Sự kiện ${id}`, calendarId: 'c1', start, end }) as unknown as Ev;
const D = (y: number, m: number, d: number, h = 0, min = 0) => new Date(y, m - 1, d, h, min);
const hm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const dmy = (d: Date) => `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;

describe('startOfWeek', () => {
  it('chủ nhật 20/12 → thứ Hai 14/12', () => {
    const r = startOfWeek(D(2026, 12, 20, 15, 30));
    expect(dmy(r)).toBe('14/12/2026');
    expect(hm(r)).toBe('00:00');
  });

  it('thứ Hai → chính nó, giờ về 00:00', () => {
    const r = startOfWeek(D(2026, 12, 14, 10, 45));
    expect(dmy(r)).toBe('14/12/2026');
    expect(hm(r)).toBe('00:00');
  });

  it('không đổi Date đầu vào', () => {
    const input = D(2026, 12, 17, 9, 0);
    const t = input.getTime();
    startOfWeek(input);
    expect(input.getTime()).toBe(t);
  });
});

describe('weekDays', () => {
  it('7 ngày T2..CN', () => {
    const days = weekDays(D(2026, 12, 16));
    expect(days).toHaveLength(7);
    expect(days.map(dmy)).toEqual([
      '14/12/2026', '15/12/2026', '16/12/2026', '17/12/2026', '18/12/2026', '19/12/2026', '20/12/2026',
    ]);
    expect(days[0].getDay()).toBe(1);
    expect(days[6].getDay()).toBe(0);
  });
});

describe('monthGrid', () => {
  it('tháng 12/2026: 5 hàng, từ 30/11/2026 đến 03/01/2027, mỗi hàng 7 ngày', () => {
    const grid = monthGrid(D(2026, 12, 1));
    expect(grid).toHaveLength(5);
    for (const row of grid) expect(row).toHaveLength(7);
    expect(dmy(grid[0][0])).toBe('30/11/2026');
    expect(dmy(grid[4][6])).toBe('3/1/2027');
    expect(grid[0][0].getDay()).toBe(1);
  });
});

describe('eventsOnDay', () => {
  const list = [
    ev('c', '2026-12-14T14:00', '2026-12-14T15:00'),
    ev('a', '2026-12-14T09:00', '2026-12-14T10:00'),
    ev('x', '2026-12-15T09:00', '2026-12-15T10:00'),
    ev('b', '2026-12-14T11:00', '2026-12-14T12:00'),
  ];

  it('lọc theo ngày bắt đầu và sắp theo start', () => {
    expect(eventsOnDay(list, D(2026, 12, 14)).map((e) => e.id)).toEqual(['a', 'b', 'c']);
    expect(eventsOnDay(list, D(2026, 12, 15)).map((e) => e.id)).toEqual(['x']);
    expect(eventsOnDay(list, D(2026, 12, 16))).toEqual([]);
  });

  it('không đổi mảng vào', () => {
    const copy = list.map((e) => e.id);
    eventsOnDay(list, D(2026, 12, 14));
    expect(list.map((e) => e.id)).toEqual(copy);
  });
});

describe('layoutDay', () => {
  const find = (r: ReturnType<typeof layoutDay>, id: string) => r.find((x) => x.event.id === id)!;

  it('hai sự kiện chồng giờ → 2 cột, cột 0 và 1', () => {
    const r = layoutDay([ev('a', '2026-12-14T09:00', '2026-12-14T10:00'), ev('b', '2026-12-14T09:30', '2026-12-14T10:30')]);
    expect(r).toHaveLength(2);
    expect(find(r, 'a')).toMatchObject({ column: 0, columns: 2 });
    expect(find(r, 'b')).toMatchObject({ column: 1, columns: 2 });
  });

  it('không chồng → mỗi sự kiện 1 cột', () => {
    const r = layoutDay([ev('a', '2026-12-14T09:00', '2026-12-14T10:00'), ev('b', '2026-12-14T11:00', '2026-12-14T12:00')]);
    for (const x of r) expect(x).toMatchObject({ column: 0, columns: 1 });
  });

  it('A chồng B, B chồng C, A không chồng C → columns 2, C ở cột 0', () => {
    const r = layoutDay([
      ev('a', '2026-12-14T09:00', '2026-12-14T10:00'),
      ev('b', '2026-12-14T09:30', '2026-12-14T11:00'),
      ev('c', '2026-12-14T10:30', '2026-12-14T11:30'),
    ]);
    expect(find(r, 'a')).toMatchObject({ column: 0, columns: 2 });
    expect(find(r, 'b')).toMatchObject({ column: 1, columns: 2 });
    expect(find(r, 'c')).toMatchObject({ column: 0, columns: 2 });
  });

  it('chạm mép (end == start) không tính chồng', () => {
    const r = layoutDay([ev('a', '2026-12-14T09:00', '2026-12-14T10:00'), ev('b', '2026-12-14T10:00', '2026-12-14T11:00')]);
    for (const x of r) expect(x).toMatchObject({ column: 0, columns: 1 });
  });

  it('không đổi mảng vào', () => {
    const list = [ev('b', '2026-12-14T09:30', '2026-12-14T10:30'), ev('a', '2026-12-14T09:00', '2026-12-14T10:00')];
    layoutDay(list);
    expect(list.map((e) => e.id)).toEqual(['b', 'a']);
  });
});

describe('freeSlots', () => {
  const opts = { from: 8, to: 17, minMinutes: 30 };
  const day = D(2026, 12, 14);
  const fmt = (slots: { start: Date; end: Date }[]) => slots.map((s) => `${hm(s.start)}-${hm(s.end)}`);

  it('khoảng trống giữa các sự kiện', () => {
    const list = [
      ev('a', '2026-12-14T08:00', '2026-12-14T09:00'),
      ev('b', '2026-12-14T10:00', '2026-12-14T12:00'),
      ev('c', '2026-12-14T13:30', '2026-12-14T17:00'),
    ];
    expect(fmt(freeSlots(list, day, opts))).toEqual(['09:00-10:00', '12:00-13:30']);
  });

  it('gộp sự kiện chồng giờ', () => {
    const list = [ev('a', '2026-12-14T09:00', '2026-12-14T10:30'), ev('b', '2026-12-14T10:00', '2026-12-14T11:00')];
    expect(fmt(freeSlots(list, day, opts))).toEqual(['08:00-09:00', '11:00-17:00']);
  });

  it('cắt phần ngoài giờ làm', () => {
    const list = [ev('a', '2026-12-14T07:00', '2026-12-14T08:30'), ev('b', '2026-12-14T16:00', '2026-12-14T18:00')];
    expect(fmt(freeSlots(list, day, opts))).toEqual(['08:30-16:00']);
  });

  it('bỏ khoảng ngắn hơn 30 phút', () => {
    const list = [ev('a', '2026-12-14T08:00', '2026-12-14T09:00'), ev('b', '2026-12-14T09:20', '2026-12-14T17:00')];
    expect(fmt(freeSlots(list, day, opts))).toEqual([]);
  });

  it('ngày không có sự kiện → một khoảng 08:00–17:00', () => {
    expect(fmt(freeSlots([ev('x', '2026-12-15T09:00', '2026-12-15T10:00')], day, opts))).toEqual(['08:00-17:00']);
  });

  it('không đổi mảng vào', () => {
    const list = [ev('b', '2026-12-14T10:00', '2026-12-14T11:00'), ev('a', '2026-12-14T09:00', '2026-12-14T10:30')];
    freeSlots(list, day, opts);
    expect(list.map((e) => e.id)).toEqual(['b', 'a']);
  });
});
