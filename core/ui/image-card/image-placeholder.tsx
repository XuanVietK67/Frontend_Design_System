import type { ComponentProps } from 'react';
import { Image } from 'lucide-react';
import { cn } from '@core/lib/utils';
import {
  IMAGE_RATIO_CLASS,
  IMAGE_TONE_CLASS,
  type ImageRatio,
  type ImageTone,
} from './image-placeholder-variants';

export interface ImagePlaceholderProps extends Omit<ComponentProps<'div'>, 'children'> {
  tone?: ImageTone;
  ratio?: ImageRatio;
  alt?: string;
}

export function ImagePlaceholder({
  tone = 1,
  ratio = 'landscape',
  alt,
  className,
  ...props
}: ImagePlaceholderProps) {
  const hasAlt = Boolean(alt && alt.trim().length > 0);

  return (
    <div
      role={hasAlt ? 'img' : undefined}
      aria-label={hasAlt ? alt : undefined}
      aria-hidden={hasAlt ? undefined : true}
      className={cn(
        'flex w-full items-center justify-center',
        IMAGE_TONE_CLASS[tone],
        IMAGE_RATIO_CLASS[ratio],
        className,
      )}
      {...props}
    >
      <Image aria-hidden="true" className="size-8" />
    </div>
  );
}
