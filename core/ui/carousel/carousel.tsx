'use client';

import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
} from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { messages } from '@core/i18n/locale';
import { cn } from '@core/lib/utils';
import { IconButton } from '@core/ui/icon-button/icon-button';
import { getCarouselState, type CarouselState } from './carousel-utils';

interface CarouselItemContextValue {
  index: number;
  count: number;
}

const CarouselItemContext = createContext<CarouselItemContextValue | null>(null);

export interface CarouselProps extends ComponentProps<'section'> {
  label: string;
  trackClassName?: string;
}

function getItemStride(track: HTMLDivElement): number {
  const first = track.children[0] as HTMLElement | undefined;
  const second = track.children[1] as HTMLElement | undefined;
  if (first && second) {
    const stride = second.offsetLeft - first.offsetLeft;
    if (stride > 0) return stride;
  }
  return first?.offsetWidth || track.clientWidth;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function Carousel({
  label,
  trackClassName,
  className,
  children,
  ...props
}: CarouselProps) {
  const items = Children.toArray(children);
  const count = items.length;
  const trackRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<CarouselState>(() => ({
    index: 0,
    canPrev: false,
    canNext: count > 1,
  }));

  const syncState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const next = getCarouselState({
      scrollLeft: track.scrollLeft,
      clientWidth: track.clientWidth,
      scrollWidth: track.scrollWidth,
      itemWidth: getItemStride(track),
      count,
    });
    setState((prev) =>
      prev.index === next.index &&
      prev.canPrev === next.canPrev &&
      prev.canNext === next.canNext
        ? prev
        : next,
    );
  }, [count]);

  useEffect(() => {
    syncState();
    const track = trackRef.current;
    if (!track || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(syncState);
    observer.observe(track);
    return () => observer.disconnect();
  }, [syncState]);

  const scrollToIndex = useCallback(
    (targetIndex: number) => {
      const track = trackRef.current;
      if (!track || count === 0) return;

      const clamped = Math.max(0, Math.min(count - 1, targetIndex));
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      const first = track.children[0] as HTMLElement | undefined;
      const target = track.children[clamped] as HTMLElement | undefined;

      let left: number;
      if (clamped === 0) {
        left = 0;
      } else if (clamped === count - 1) {
        left = maxScroll;
      } else if (first && target) {
        left = Math.min(maxScroll, Math.max(0, target.offsetLeft - first.offsetLeft));
      } else {
        left = Math.min(maxScroll, clamped * getItemStride(track));
      }

      const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';
      track.scrollTo({ left, behavior });
    },
    [count],
  );

  const handlePrev = () => {
    if (!state.canPrev) return;
    scrollToIndex(state.index - 1);
  };

  const handleNext = () => {
    if (!state.canNext) return;
    scrollToIndex(state.index + 1);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;

    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        scrollToIndex(state.index - 1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        scrollToIndex(state.index + 1);
        break;
      case 'Home':
        event.preventDefault();
        scrollToIndex(0);
        break;
      case 'End':
        event.preventDefault();
        scrollToIndex(count - 1);
        break;
    }
  };

  return (
    <section
      aria-roledescription={messages.carousel.roledescription}
      aria-label={label}
      className={cn('space-y-3', className)}
      {...props}
    >
      {/* Khung cuộn ngang nhận focus bàn phím để hỗ trợ phím mũi tên, Home/End và axe scrollable-region-focusable. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div
        ref={trackRef}
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        onScroll={syncState}
        onKeyDown={handleKeyDown}
        className={cn(
          'flex snap-x snap-mandatory overflow-x-auto scrollbar-none rounded-xl',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
          trackClassName,
        )}
      >
        {items.map((child, idx) => {
          const key = isValidElement(child) && child.key != null ? child.key : idx;
          return (
            <CarouselItemContext.Provider key={key} value={{ index: idx + 1, count }}>
              {child}
            </CarouselItemContext.Provider>
          );
        })}
      </div>

      {count > 0 && (
        <div className="flex items-center justify-between gap-4">
          <span
            aria-live="polite"
            aria-atomic="true"
            className="text-sm font-medium tabular-nums text-text-muted"
          >
            {messages.carousel.status(state.index + 1, count)}
          </span>

          <div className="flex items-center gap-2">
            <IconButton
              variant="outline"
              size="sm"
              className="rounded-full"
              aria-label={messages.carousel.previous}
              disabled={!state.canPrev}
              onClick={handlePrev}
            >
              <ChevronLeft aria-hidden="true" />
            </IconButton>

            <IconButton
              variant="outline"
              size="sm"
              className="rounded-full"
              aria-label={messages.carousel.next}
              disabled={!state.canNext}
              onClick={handleNext}
            >
              <ChevronRight aria-hidden="true" />
            </IconButton>
          </div>
        </div>
      )}
    </section>
  );
}

export type CarouselItemProps = ComponentProps<'div'>;

export function CarouselItem({
  className,
  'aria-label': ariaLabel,
  ...props
}: CarouselItemProps) {
  const ctx = useContext(CarouselItemContext);
  const label =
    ariaLabel ?? (ctx ? messages.carousel.status(ctx.index, ctx.count) : undefined);

  return (
    <div
      role="group"
      aria-roledescription={messages.carousel.slideRoledescription}
      aria-label={label}
      className={cn('basis-full shrink-0 snap-start', className)}
      {...props}
    />
  );
}
