export type ImageTone = 1 | 2 | 3 | 4 | 5 | 6;
export type ImageRatio = 'landscape' | 'square' | 'portrait' | 'wide';

export const IMAGE_TONE_CLASS: Record<ImageTone, string> = {
  1: 'bg-category-1-surface text-category-1',
  2: 'bg-category-2-surface text-category-2',
  3: 'bg-category-3-surface text-category-3',
  4: 'bg-category-4-surface text-category-4',
  5: 'bg-category-5-surface text-category-5',
  6: 'bg-category-6-surface text-category-6',
};

export const IMAGE_RATIO_CLASS: Record<ImageRatio, string> = {
  landscape: 'aspect-4/3',
  square: 'aspect-square',
  portrait: 'aspect-3/4',
  wide: 'aspect-3/2',
};
