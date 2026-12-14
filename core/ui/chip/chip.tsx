'use client';

import { useState, type ComponentProps } from 'react';
import { Check } from 'lucide-react';
import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui';
import { cn } from '@core/lib/utils';

const GROUP_CLASS =
  'flex gap-2 overflow-x-auto scrollbar-none p-1 md:flex-wrap md:overflow-visible';

type BaseChipGroupProps = Omit<
  ComponentProps<typeof ToggleGroupPrimitive.Root>,
  'type' | 'value' | 'defaultValue' | 'onValueChange'
> & {
  label: string;
};

export interface SingleChipGroupProps extends BaseChipGroupProps {
  type: 'single';
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export interface MultipleChipGroupProps extends BaseChipGroupProps {
  type: 'multiple';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}

export type ChipGroupProps = SingleChipGroupProps | MultipleChipGroupProps;

function SingleChipGroup({
  label,
  value,
  defaultValue = '',
  onValueChange,
  className,
  type: _type,
  ...props
}: SingleChipGroupProps) {
  void _type;
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;

  const handleValueChange = (next: string) => {
    if (!next) return;
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  return (
    <ToggleGroupPrimitive.Root
      type="single"
      aria-label={label}
      value={current}
      onValueChange={handleValueChange}
      className={cn(GROUP_CLASS, className)}
      {...props}
    />
  );
}

export function ChipGroup(props: ChipGroupProps) {
  if (props.type === 'single') {
    return <SingleChipGroup {...props} />;
  }

  const { label, className, type: _type, ...rest } = props;
  void _type;

  return (
    <ToggleGroupPrimitive.Root
      type="multiple"
      aria-label={label}
      className={cn(GROUP_CLASS, className)}
      {...rest}
    />
  );
}

export type ChipProps = ComponentProps<typeof ToggleGroupPrimitive.Item>;

export function Chip({ className, children, ...props }: ChipProps) {
  return (
    <ToggleGroupPrimitive.Item
      type="button"
      className={cn(
        'group inline-flex min-h-control-sm shrink-0 cursor-pointer items-center justify-center gap-1.5',
        'rounded-full border border-border-strong bg-surface-raised px-4 py-1 text-sm font-medium text-text',
        'transition-colors duration-(--ds-duration-fast) ease-standard hover:bg-surface-hover',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
        'disabled:cursor-not-allowed disabled:opacity-50',
        'data-[state=on]:border-text data-[state=on]:bg-surface-selected data-[state=on]:text-text',
        className,
      )}
      {...props}
    >
      <Check
        aria-hidden="true"
        className="hidden size-4 shrink-0 group-data-[state=on]:inline-block"
      />
      <span>{children}</span>
    </ToggleGroupPrimitive.Item>
  );
}
