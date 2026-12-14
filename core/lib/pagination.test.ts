import { describe, expect, it } from 'vitest';
import { getPageItems } from './pagination';

const E = 'ellipsis';

describe('getPageItems', () => {
  it('pageCount ≤ 7: liệt kê hết', () => {
    expect(getPageItems(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(getPageItems(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(getPageItems(1, 1)).toEqual([1]);
  });

  it('page ≤ 4: 1..5, …, N', () => {
    expect(getPageItems(1, 10)).toEqual([1, 2, 3, 4, 5, E, 10]);
    expect(getPageItems(4, 10)).toEqual([1, 2, 3, 4, 5, E, 10]);
  });

  it('page ở giữa: 1, …, page-1, page, page+1, …, N', () => {
    expect(getPageItems(5, 10)).toEqual([1, E, 4, 5, 6, E, 10]);
    expect(getPageItems(6, 10)).toEqual([1, E, 5, 6, 7, E, 10]);
  });

  it('page ≥ N-3: 1, …, N-4..N', () => {
    expect(getPageItems(7, 10)).toEqual([1, E, 6, 7, 8, 9, 10]);
    expect(getPageItems(10, 10)).toEqual([1, E, 6, 7, 8, 9, 10]);
  });

  it('luôn 7 ô khi pageCount > 7', () => {
    for (const n of [8, 9, 10, 25, 100]) {
      for (let p = 1; p <= n; p++) expect(getPageItems(p, n), `${p}/${n}`).toHaveLength(7);
    }
  });
});
