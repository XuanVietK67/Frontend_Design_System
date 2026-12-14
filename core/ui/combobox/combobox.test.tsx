// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Combobox } from './combobox';

vi.mock('@core/i18n/locale', async () => {
  const { enMessages } = await import('@core/i18n/en');
  return { messages: enMessages, locale: 'en', intlLocale: 'en-US' };
});

const options = [{ value: 'a', label: 'Alpha' }];

describe('Combobox (locale en)', () => {
  it('placeholder mặc định "Select an item"', () => {
    render(<Combobox options={options} />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Select an item');
  });

  it('prop placeholder ghi đè', () => {
    render(<Combobox options={options} placeholder="Pick one" />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Pick one');
    expect(screen.getByRole('combobox')).not.toHaveTextContent('Select an item');
  });
});
