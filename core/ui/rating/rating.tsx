import type { ComponentProps } from 'react';
import { Star } from 'lucide-react';
import { messages } from '@core/i18n/locale';
import { formatNumber } from '@core/lib/format';
import { cn } from '@core/lib/utils';

export interface RatingProps extends ComponentProps<'span'> {
  value: number;
  max?: number;
  count?: number;
  size?: 'sm' | 'md';
}

export function Rating({
  value,
  max = 5,
  count,
  size = 'md',
  className,
  ...props
}: RatingProps) {
  const formattedValue = formatNumber(value);
  const iconClass = size === 'sm' ? 'size-3.5' : 'size-4';
  const textClass = size === 'sm' ? 'text-xs' : 'text-sm';

  return (
    <span
      className={cn('inline-flex items-center gap-1 leading-none', textClass, className)}
      {...props}
    >
      <Star aria-hidden="true" className={cn(iconClass, 'shrink-0 fill-current text-action-primary')} />
      <span aria-hidden="true" className="font-medium tabular-nums text-text">
        {formattedValue}
      </span>
      <span className="sr-only">{messages.rating.score(formattedValue, max)}</span>
      {count !== undefined && (
        <>
          <span aria-hidden="true" className="text-text-muted">
            ·
          </span>
          <span className="tabular-nums text-text-muted">
            {messages.rating.count(formatNumber(count))}
          </span>
        </>
      )}
    </span>
  );
}
