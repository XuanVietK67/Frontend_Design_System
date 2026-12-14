import { describe, expect, it } from 'vitest';
import { getCarouselState } from './carousel-utils';

const base = { clientWidth: 300, scrollWidth: 1500, itemWidth: 300, count: 5 };

describe('getCarouselState', () => {
  it('ở đầu: index 0, không lùi được, tiến được', () => {
    expect(getCarouselState({ ...base, scrollLeft: 0 })).toEqual({ index: 0, canPrev: false, canNext: true });
  });

  it('ở giữa: scrollLeft 1.6 × itemWidth làm tròn thành index 2', () => {
    const s = getCarouselState({ ...base, scrollLeft: 1.6 * 300 });
    expect(s.index).toBe(2);
    expect(s.canPrev).toBe(true);
    expect(s.canNext).toBe(true);
  });

  it('ở cuối: index 4, canNext sai', () => {
    expect(getCarouselState({ ...base, scrollLeft: 1200 })).toEqual({ index: 4, canPrev: true, canNext: false });
  });

  it('canNext sai khi scrollLeft + clientWidth ≥ scrollWidth - 1', () => {
    expect(getCarouselState({ ...base, scrollLeft: 1199 }).canNext).toBe(false);
    expect(getCarouselState({ ...base, scrollLeft: 1198 }).canNext).toBe(true);
  });

  it('kẹp index trong [0, count - 1] khi scrollLeft vượt', () => {
    expect(getCarouselState({ ...base, scrollLeft: 5000 }).index).toBe(4);
    expect(getCarouselState({ ...base, scrollLeft: -50 }).index).toBe(0);
  });
});
