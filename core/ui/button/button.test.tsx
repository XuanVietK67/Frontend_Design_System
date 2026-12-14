// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './button';

describe('Button', () => {
  it('mặc định type="button"', () => {
    render(<Button>Lưu thay đổi</Button>);
    expect(screen.getByRole('button', { name: 'Lưu thay đổi' })).toHaveAttribute('type', 'button');
  });

  it('loading: disabled, aria-busy="true", giữ nhãn, click không gọi onClick', async () => {
    const onClick = vi.fn();
    render(
      <Button loading onClick={onClick}>
        Lưu thay đổi
      </Button>,
    );
    const btn = screen.getByRole('button', { name: /Lưu thay đổi/ });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
    expect(btn).toHaveTextContent('Lưu thay đổi');
    await userEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('không loading: không aria-busy, click gọi onClick', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Lưu thay đổi</Button>);
    const btn = screen.getByRole('button', { name: 'Lưu thay đổi' });
    expect(btn).not.toHaveAttribute('aria-busy', 'true');
    await userEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('asChild với <a href> ra link', () => {
    render(
      <Button asChild>
        <a href="/khach-hang">Xem khách hàng</a>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Xem khách hàng' });
    expect(link).toHaveAttribute('href', '/khach-hang');
    expect(screen.queryByRole('button')).toBeNull();
  });
});
