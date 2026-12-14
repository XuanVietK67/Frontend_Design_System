'use client';

import { useId } from 'react';
import { Star } from 'lucide-react';
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui';
import { messages } from '@core/i18n/locale';
import { cn } from '@core/lib/utils';

export interface RatingInputProps {
  value: number;
  onValueChange: (value: number) => void;
  label: string;
  max?: number;
  disabled?: boolean;
  className?: string;
}

export function RatingInput({
  value,
  onValueChange,
  label,
  max = 5,
  disabled = false,
  className,
}: RatingInputProps) {
  const labelId = useId();
  const stars = Array.from({ length: max }, (_, idx) => idx + 1);

  return (
    <div className={cn('space-y-2', className)}>
      <span id={labelId} className="block text-sm font-medium text-text">
        {label}
      </span>
      <RadioGroupPrimitive.Root
        aria-labelledby={labelId}
        orientation="horizontal"
        value={value > 0 ? String(value) : ''}
        onValueChange={(next) => onValueChange(Number(next))}
        disabled={disabled}
        className="inline-flex items-center gap-1"
      >
        {stars.map((n) => {
          const filled = n <= value;
          return (
            <RadioGroupPrimitive.Item
              key={n}
              value={String(n)}
              aria-label={messages.rating.star(n)}
              className={cn(
                'inline-flex size-control-sm shrink-0 cursor-pointer items-center justify-center rounded-md',
                'transition-colors duration-(--ds-duration-fast) ease-standard hover:bg-surface-hover',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
                'disabled:cursor-not-allowed disabled:opacity-50',
              )}
            >
              <Star
                aria-hidden="true"
                className={cn(
                  'size-5 transition-colors duration-(--ds-duration-fast) ease-standard',
                  filled ? 'fill-current text-action-primary' : 'text-border-strong',
                )}
              />
            </RadioGroupPrimitive.Item>
          );
        })}
      </RadioGroupPrimitive.Root>
    </div>
  );
}
