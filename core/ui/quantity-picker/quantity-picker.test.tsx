// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { QuantityPicker } from './quantity-picker';

describe('QuantityPicker', () => {
  it('nhóm có tên = nhãn', () => {
    render(<QuantityPicker label="Người lớn" value={2} onValueChange={() => {}} />);
    expect(screen.getByRole('group', { name: 'Người lớn' })).toBeInTheDocument();
  });

  it('"Tăng" gọi onValueChange(value + step)', async () => {
    const onValueChange = vi.fn();
    render(<QuantityPicker label="Người lớn" value={2} step={2} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Tăng' }));
    expect(onValueChange).toHaveBeenCalledWith(4);
  });

  it('"Giảm" gọi onValueChange(value - step)', async () => {
    const onValueChange = vi.fn();
    render(<QuantityPicker label="Người lớn" value={3} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Giảm' }));
    expect(onValueChange).toHaveBeenCalledWith(2);
  });

  it('ở max "Tăng" disabled; ở min "Giảm" disabled', () => {
    const { rerender } = render(<QuantityPicker label="Em bé" value={5} max={5} onValueChange={() => {}} />);
    expect(screen.getByRole('button', { name: 'Tăng' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Giảm' })).toBeEnabled();
    rerender(<QuantityPicker label="Em bé" value={0} min={0} max={5} onValueChange={() => {}} />);
    expect(screen.getByRole('button', { name: 'Giảm' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Tăng' })).toBeEnabled();
  });

  it('số hiện trong vùng aria-live="polite"; hint hiện ra', () => {
    render(<QuantityPicker label="Trẻ em" hint="Từ 2 đến 12 tuổi" value={7} onValueChange={() => {}} />);
    const group = screen.getByRole('group', { name: /Trẻ em/ });
    const live = group.querySelector('[aria-live="polite"]');
    expect(live).not.toBeNull();
    expect(live).toHaveTextContent('7');
    expect(within(group).getByText('Từ 2 đến 12 tuổi')).toBeInTheDocument();
  });
});
