import type { ComponentProps } from 'react';
import { Check } from 'lucide-react';
import { messages } from '@core/i18n/locale';
import { cn } from '@core/lib/utils';

export interface StepItem {
  label: string;
  description?: string;
}

export interface StepsProps extends Omit<ComponentProps<'nav'>, 'children'> {
  steps: readonly StepItem[];
  current: number;
  label: string;
}

export function Steps({ steps, current, label, className, ...props }: StepsProps) {
  return (
    <nav aria-label={label} className={cn('w-full', className)} {...props}>
      <ol className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-2">
        {steps.map((step, index) => {
          const isCompleted = index < current;
          const isCurrent = index === current;
          const isLast = index === steps.length - 1;

          return (
            <li
              key={`${index}-${step.label}`}
              aria-current={isCurrent ? 'step' : undefined}
              className="relative flex min-w-0 flex-1 items-start gap-3 sm:flex-col sm:gap-2"
            >
              <div className="flex items-center sm:w-full">
                <span
                  className={cn(
                    'flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                    isCompleted && 'bg-action-primary text-action-primary-text',
                    isCurrent && 'border-2 border-action-primary bg-surface-raised text-action-primary',
                    !isCompleted && !isCurrent && 'border border-border-strong bg-surface-raised text-text-muted',
                  )}
                >
                  {isCompleted ? (
                    <>
                      <Check aria-hidden="true" className="size-4" />
                      <span className="sr-only">{messages.steps.completed}</span>
                    </>
                  ) : (
                    <span aria-hidden="true">{index + 1}</span>
                  )}
                </span>
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'hidden h-0.5 flex-1 sm:mx-2 sm:block',
                      isCompleted ? 'bg-action-primary' : 'bg-border',
                    )}
                  />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-0.5 pt-1 sm:pt-0 sm:pr-2">
                <p
                  className={cn(
                    'text-sm leading-snug break-words',
                    isCurrent
                      ? 'font-semibold text-text'
                      : isCompleted
                        ? 'font-medium text-text'
                        : 'text-text-muted',
                  )}
                >
                  {step.label}
                </p>
                {step.description && (
                  <p className="text-xs leading-snug break-words text-text-muted">
                    {step.description}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
