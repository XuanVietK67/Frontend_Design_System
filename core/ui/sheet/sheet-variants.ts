import { cva, type VariantProps } from 'class-variance-authority';

export const sheetContentVariants = cva(
  [
    'fixed z-50 flex w-full flex-col gap-4 overflow-y-auto',
    'bg-surface-raised p-6 text-text shadow-lg',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
  ].join(' '),
  {
    variants: {
      side: {
        right: 'inset-y-0 right-0 max-w-md border-l border-border',
        left: 'inset-y-0 left-0 max-w-md border-r border-border',
        bottom:
          'inset-x-0 bottom-0 max-h-5/6 rounded-t-xl border-t border-border md:mx-auto md:max-w-lg',
      },
    },
    defaultVariants: {
      side: 'right',
    },
  },
);

export type SheetContentVariantProps = VariantProps<typeof sheetContentVariants>;
