'use client';

import type { ComponentProps, ReactNode } from 'react';
import { Heart } from 'lucide-react';
import { messages } from '@core/i18n/locale';
import { cn } from '@core/lib/utils';
import { IconButton } from '@core/ui/icon-button/icon-button';
import { Rating } from '@core/ui/rating/rating';
import { Skeleton } from '@core/ui/skeleton/skeleton';
import { ImagePlaceholder } from './image-placeholder';
import { IMAGE_RATIO_CLASS, type ImageRatio, type ImageTone } from './image-placeholder-variants';

export interface ImageCardProps extends Omit<ComponentProps<'article'>, 'title'> {
  href: string;
  title: string;
  image?: {
    src: string;
    alt: string;
  };
  tone?: ImageTone;
  ratio?: ImageRatio;
  meta?: string;
  price?: ReactNode;
  rating?: {
    value: number;
    count?: number;
  };
  badge?: string;
  favorite?: {
    pressed: boolean;
    onPressedChange: (pressed: boolean) => void;
  };
}

export function ImageCard({
  href,
  title,
  image,
  tone = 1,
  ratio = 'landscape',
  meta,
  price,
  rating,
  badge,
  favorite,
  className,
  ...props
}: ImageCardProps) {
  return (
    <article className={cn('group relative flex flex-col gap-3', className)} {...props}>
      <div
        className={cn(
          'relative overflow-hidden rounded-lg shadow-sm',
          IMAGE_RATIO_CLASS[ratio],
        )}
      >
        {image?.src ? (
          <img
            src={image.src}
            alt={image.alt}
            className="size-full object-cover object-center"
          />
        ) : (
          <ImagePlaceholder tone={tone} ratio={ratio} className="size-full" />
        )}

        {badge && (
          <span className="pointer-events-none absolute top-3 left-3 z-10 inline-flex items-center rounded-full bg-surface-raised px-3 py-1 text-xs font-medium text-text shadow-sm">
            {badge}
          </span>
        )}

        {favorite && (
          <IconButton
            variant="secondary"
            size="sm"
            aria-label={messages.imageCard.favorite(title)}
            aria-pressed={favorite.pressed}
            onClick={() => favorite.onPressedChange(!favorite.pressed)}
            className="absolute top-2 right-2 z-20 rounded-full bg-surface-raised text-text shadow-sm hover:bg-surface-hover"
          >
            <Heart
              aria-hidden="true"
              className={cn(favorite.pressed && 'fill-current text-action-primary')}
            />
          </IconButton>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <h3 className="text-base font-semibold leading-snug text-text">
          <a
            href={href}
            className="rounded-sm after:absolute after:inset-0 after:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            {title}
          </a>
        </h3>
        {meta && <p className="text-sm text-text-muted">{meta}</p>}
        {(price || rating) && (
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-sm">
            {price && <div className="font-semibold text-text">{price}</div>}
            {rating && <Rating value={rating.value} count={rating.count} size="sm" />}
          </div>
        )}
      </div>
    </article>
  );
}

export interface ImageCardSkeletonProps {
  ratio?: ImageRatio;
  className?: string;
}

export function ImageCardSkeleton({ ratio = 'landscape', className }: ImageCardSkeletonProps) {
  return (
    <div aria-hidden="true" className={cn('flex flex-col gap-3', className)}>
      <Skeleton className={cn('w-full rounded-lg', IMAGE_RATIO_CLASS[ratio])} />
      <div className="space-y-2">
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="h-4 w-3/5" />
        <div className="flex items-center justify-between pt-1">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-20" />
        </div>
      </div>
    </div>
  );
}
