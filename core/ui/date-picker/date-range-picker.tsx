'use client';

import { useState } from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import type { DateRange, Matcher } from 'react-day-picker';
import { messages } from '@core/i18n/locale';
import { formatDate } from '@core/lib/format';
import { cn } from '@core/lib/utils';
import { Button } from '@core/ui/button/button';
import { Calendar } from './calendar';

export type { DateRange };

export interface DateRangePickerProps {
  value?: DateRange;
  onValueChange?: (value: DateRange | undefined) => void;
  placeholder?: string;
  disabled?: boolean | Matcher | Matcher[];
  disabledDates?: Matcher | Matcher[];
  defaultMonth?: Date;
  id?: string;
  required?: boolean;
  className?: string;
  'aria-invalid'?: boolean | 'true' | 'false';
  'aria-describedby'?: string;
  'aria-labelledby'?: string;
  'aria-label'?: string;
}

function focusCalendarDay(content: HTMLElement | null) {
  if (!content) return;
  const target =
    content.querySelector<HTMLButtonElement>('td[data-selected="true"] button:not([disabled])') ??
    content.querySelector<HTMLButtonElement>('td button[tabindex="0"]:not([disabled])') ??
    content.querySelector<HTMLButtonElement>('td button:not([disabled])');
  target?.focus();
}

export function DateRangePicker({
  value,
  onValueChange,
  placeholder = messages.datePicker.rangePlaceholder,
  disabled,
  disabledDates,
  defaultMonth,
  id,
  required,
  className,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
  'aria-labelledby': ariaLabelledBy,
  'aria-label': ariaLabel,
}: DateRangePickerProps) {
  const [open, setOpen] = useState(false);

  const isTriggerDisabled = typeof disabled === 'boolean' ? disabled : false;
  const calendarDisabled =
    disabledDates ?? (typeof disabled === 'boolean' ? undefined : disabled);

  const handleSelect = (next: DateRange | undefined) => {
    onValueChange?.(next);
    if (next?.from && next?.to) {
      setOpen(false);
    }
  };

  let displayText = placeholder;
  if (value?.from && value?.to) {
    displayText = `${formatDate(value.from)} – ${formatDate(value.to)}`;
  } else if (value?.from) {
    displayText = `${formatDate(value.from)} – …`;
  }

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild>
        <Button
          type="button"
          variant="outline"
          id={id}
          disabled={isTriggerDisabled}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-required={required || undefined}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          aria-labelledby={ariaLabelledBy}
          aria-label={ariaLabel}
          className={cn(
            'w-full justify-start gap-2 font-normal aria-invalid:border-status-danger',
            !value?.from && 'text-text-muted',
            className,
          )}
        >
          <CalendarIcon aria-hidden="true" className="size-4 shrink-0 text-text-muted" />
          <span className="truncate tabular-nums">{displayText}</span>
        </Button>
      </PopoverPrimitive.Trigger>

      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={4}
          collisionPadding={8}
          aria-label={messages.datePicker.dialogLabel}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            focusCalendarDay(event.currentTarget as HTMLElement | null);
          }}
          className="z-50 w-auto rounded-lg border border-border bg-surface-raised p-3 text-text shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          <Calendar
            mode="range"
            resetOnSelect
            selected={value}
            defaultMonth={value?.from ?? defaultMonth}
            disabled={calendarDisabled}
            onSelect={handleSelect}
          />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
