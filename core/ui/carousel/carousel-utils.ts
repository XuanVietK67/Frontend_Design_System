export interface CarouselStateInput {
  scrollLeft: number;
  clientWidth: number;
  scrollWidth: number;
  itemWidth: number;
  count: number;
}

export interface CarouselState {
  index: number;
  canPrev: boolean;
  canNext: boolean;
}

export function getCarouselState({
  scrollLeft,
  clientWidth,
  scrollWidth,
  itemWidth,
  count,
}: CarouselStateInput): CarouselState {
  if (count <= 0) {
    return { index: 0, canPrev: false, canNext: false };
  }

  const rawIndex = itemWidth > 0 ? Math.round(scrollLeft / itemWidth) : 0;
  const index = Math.max(0, Math.min(count - 1, rawIndex));
  const canPrev = index > 0 || scrollLeft > 1;
  const canNext = scrollLeft + clientWidth < scrollWidth - 1;

  return { index, canPrev, canNext };
}
