// @vitest-environment jsdom
import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Steps } from './steps';

const steps = [
  { label: 'Chọn ngày' },
  { label: 'Thông tin khách' },
  { label: 'Thanh toán' },
  { label: 'Xác nhận' },
];

describe('Steps', () => {
  it('nav theo label, ol có 4 li', () => {
    render(<Steps steps={steps} current={1} label="Các bước đặt chỗ" />);
    const nav = screen.getByRole('navigation', { name: 'Các bước đặt chỗ' });
    expect(within(nav).getAllByRole('listitem')).toHaveLength(4);
    expect(nav.querySelector('ol')).not.toBeNull();
  });

  it('bước current có aria-current="step"; bước trước có "Đã xong"', () => {
    render(<Steps steps={steps} current={1} label="Các bước đặt chỗ" />);
    const items = screen.getAllByRole('listitem');
    const current = document.querySelectorAll('[aria-current="step"]');
    expect(current).toHaveLength(1);
    expect(current[0].closest('li')).toBe(items[1]);
    expect(items[0]).toHaveTextContent('Đã xong');
    expect(items[1]).not.toHaveTextContent('Đã xong');
    expect(items[2]).not.toHaveTextContent('Đã xong');
    expect(items[3]).not.toHaveTextContent('Đã xong');
  });
});
