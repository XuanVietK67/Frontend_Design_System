'use client';

import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  DayPicker,
  type ChevronProps,
  type DayButtonProps,
  type DayPickerProps,
} from 'react-day-picker';
import { enUS, vi } from 'react-day-picker/locale';
import { locale } from '@core/i18n/locale';
import { cn } from '@core/lib/utils';

export type CalendarProps = DayPickerProps;

const DAY_PICKER_LOCALES = { vi, en: enUS };
const DEFAULT_LOCALE = DAY_PICKER_LOCALES[locale];

function CalendarChevron({ orientation, className }: ChevronProps) {
  const Icon = orientation === 'left' ? ChevronLeft : ChevronRight;
  return <Icon aria-hidden="true" className={cn('size-4', className)} />;
}

function CalendarDayButton({ className, day, modifiers, ...props }: DayButtonProps) {
  void day;
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (modifiers.focused) {
      ref.current?.focus();
    }
  }, [modifiers.focused]);

  return (
    <button
      ref={ref}
      className={cn(
        className,
        modifiers.outside && !modifiers.selected && 'text-text-muted',
        modifiers.today &&
          !modifiers.selected &&
          'font-semibold ring-1 ring-inset ring-border-strong',
        modifiers.selected &&
          !modifiers.range_middle &&
          'bg-action-primary font-medium text-action-primary-text hover:bg-action-primary-hover',
        modifiers.range_middle &&
          'rounded-none bg-surface-selected text-text hover:bg-surface-hover',
        modifiers.range_start && 'rounded-r-none',
        modifiers.range_end && 'rounded-l-none',
        modifiers.range_start && modifiers.range_end && 'rounded-md',
        modifiers.disabled && 'cursor-not-allowed opacity-40 hover:bg-transparent',
      )}
      {...props}
    />
  );
}

const BASE_CLASS_NAMES = {
  root: 'w-fit select-none',
  months: 'relative flex flex-col gap-4 sm:flex-row',
  month: 'flex flex-col gap-3',
  month_caption: 'flex h-control-sm items-center justify-center px-10',
  caption_label: 'text-sm font-semibold capitalize text-text',
  nav: 'pointer-events-none absolute inset-x-0 top-0 flex h-control-sm items-center justify-between',
  button_previous:
    'pointer-events-auto inline-flex size-control-sm cursor-pointer items-center justify-center rounded-md border border-border-strong bg-surface-raised text-text transition-colors duration-(--ds-duration-fast) ease-standard hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring aria-disabled:cursor-not-allowed aria-disabled:opacity-40',
  button_next:
    'pointer-events-auto inline-flex size-control-sm cursor-pointer items-center justify-center rounded-md border border-border-strong bg-surface-raised text-text transition-colors duration-(--ds-duration-fast) ease-standard hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring aria-disabled:cursor-not-allowed aria-disabled:opacity-40',
  month_grid: 'w-full border-collapse',
  weekdays: '',
  weekday: 'w-control-sm pb-1 text-center text-xs font-medium text-text-muted',
  weeks: '',
  week: '',
  day: 'p-0 text-center align-middle',
  day_button:
    'inline-flex size-control-sm cursor-pointer items-center justify-center rounded-md text-sm font-normal tabular-nums text-text transition-colors duration-(--ds-duration-fast) ease-standard hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
  hidden: 'invisible',
} as const;

export function Calendar({
  className,
  classNames,
  components,
  locale: localeProp = DEFAULT_LOCALE,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      locale={localeProp}
      showOutsideDays={showOutsideDays}
      className={cn(className)}
      classNames={{
        ...BASE_CLASS_NAMES,
        ...classNames,
      }}
      components={{
        Chevron: CalendarChevron,
        DayButton: CalendarDayButton,
        ...components,
      }}
      {...props}
    />
  );
}
