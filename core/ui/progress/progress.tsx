'use client';

import { useId, type ComponentProps } from 'react';
import { Progress as ProgressPrimitive } from 'radix-ui';
import { formatPercent } from '@core/lib/format';
import { cn } from '@core/lib/utils';

export interface ProgressProps
  extends Omit<ComponentProps<typeof ProgressPrimitive.Root>, 'value' | 'max'> {
  value: number;
  max?: number;
  label: string;
  showValue?: boolean;
}

export function Progress({
  value,
  max = 100,
  label,
  showValue = false,
  className,
  ...props
}: ProgressProps) {
  const labelId = useId();
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const ratio = clamped / safeMax;
  const percentage = ratio * 100;

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <span id={labelId} className="text-sm font-medium text-text">
          {label}
        </span>
        {showValue && (
          <span className="text-sm font-medium tabular-nums text-text-muted">
            {formatPercent(ratio)}
          </span>
        )}
      </div>
      <ProgressPrimitive.Root
        value={clamped}
        max={safeMax}
        aria-labelledby={labelId}
        className="relative h-2 w-full overflow-hidden rounded-full bg-surface-muted"
        {...props}
      >
        <ProgressPrimitive.Indicator
          className="h-full w-full flex-1 rounded-full bg-action-primary transition-transform duration-(--ds-duration-normal) ease-standard motion-reduce:transition-none"
          style={{ transform: `translateX(-${100 - percentage}%)` }}
        />
      </ProgressPrimitive.Root>
    </div>
  );
}
