// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from './pagination';

describe('Pagination', () => {
  it('là nav "Phân trang"', () => {
    render(<Pagination page={1} pageCount={10} onPageChange={() => {}} />);
    expect(screen.getByRole('navigation', { name: 'Phân trang' })).toBeInTheDocument();
  });

  it('trang 1: "Trang trước" disabled, "Trang 1" aria-current="page"', () => {
    render(<Pagination page={1} pageCount={10} onPageChange={() => {}} />);
    expect(screen.getByRole('button', { name: 'Trang trước' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Trang sau' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Trang 1' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Trang 2' })).not.toHaveAttribute('aria-current');
  });

  it('trang cuối: "Trang sau" disabled', () => {
    render(<Pagination page={10} pageCount={10} onPageChange={() => {}} />);
    expect(screen.getByRole('button', { name: 'Trang sau' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Trang trước' })).toBeEnabled();
  });

  it('click "Trang sau" gọi onPageChange(2)', async () => {
    const onPageChange = vi.fn();
    render(<Pagination page={1} pageCount={10} onPageChange={onPageChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Trang sau' }));
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('click nút trang gọi onPageChange(N)', async () => {
    const onPageChange = vi.fn();
    render(<Pagination page={1} pageCount={10} onPageChange={onPageChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Trang 3' }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it('ô ellipsis là "…" aria-hidden', () => {
    const { container } = render(<Pagination page={1} pageCount={10} onPageChange={() => {}} />);
    const el = Array.from(container.querySelectorAll('[aria-hidden="true"]')).find((n) => n.textContent === '…');
    expect(el).toBeTruthy();
  });
});
