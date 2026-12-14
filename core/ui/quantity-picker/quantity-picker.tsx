'use client';

import { useId } from 'react';
import { Minus, Plus } from 'lucide-react';
import { messages } from '@core/i18n/locale';
import { formatNumber } from '@core/lib/format';
import { cn } from '@core/lib/utils';
import { IconButton } from '@core/ui/icon-button/icon-button';

export interface QuantityPickerProps {
  label: string;
  hint?: string;
  value: number;
  onValueChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  className?: string;
}

export function QuantityPicker({
  label,
  hint,
  value,
  onValueChange,
  min = 0,
  max,
  step = 1,
  disabled = false,
  className,
}: QuantityPickerProps) {
  const labelId = useId();
  const hintId = useId();
  const atMin = value <= min;
  const atMax = max !== undefined && value >= max;

  const decrease = () => {
    onValueChange(Math.max(min, value - step));
  };

  const increase = () => {
    const next = value + step;
    onValueChange(max !== undefined ? Math.min(max, next) : next);
  };

  return (
    <div
      role="group"
      aria-labelledby={labelId}
      aria-describedby={hint ? hintId : undefined}
      className={cn('flex items-center justify-between gap-4 py-2', className)}
    >
      <div className="min-w-0 flex-1 space-y-0.5">
        <span id={labelId} className="block text-sm font-medium text-text">
          {label}
        </span>
        {hint && (
          <span id={hintId} className="block text-xs text-text-muted">
            {hint}
          </span>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <IconButton
          variant="outline"
          size="sm"
          className="rounded-full"
          aria-label={messages.quantity.decrease}
          disabled={disabled || atMin}
          onClick={decrease}
        >
          <Minus aria-hidden="true" />
        </IconButton>

        <span
          aria-live="polite"
          aria-atomic="true"
          className="min-w-8 text-center text-sm font-medium tabular-nums text-text"
        >
          {formatNumber(value)}
        </span>

        <IconButton
          variant="outline"
          size="sm"
          className="rounded-full"
          aria-label={messages.quantity.increase}
          disabled={disabled || atMax}
          onClick={increase}
        >
          <Plus aria-hidden="true" />
        </IconButton>
      </div>
    </div>
  );
}
