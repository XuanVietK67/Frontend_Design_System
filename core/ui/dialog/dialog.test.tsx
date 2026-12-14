// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './dialog';

vi.mock('@core/i18n/locale', async () => {
  const { enMessages } = await import('@core/i18n/en');
  return { messages: enMessages, locale: 'en', intlLocale: 'en-US' };
});

const view = (closeLabel?: string) =>
  render(
    <Dialog open>
      <DialogContent closeLabel={closeLabel}>
        <DialogTitle>Title</DialogTitle>
        <DialogDescription>Body</DialogDescription>
      </DialogContent>
    </Dialog>,
  );

describe('Dialog (locale en)', () => {
  it('nút đóng mặc định "Close"', () => {
    view();
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
  });

  it('closeLabel ghi đè', () => {
    view('Dismiss');
    expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
  });
});
