// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Progress } from './progress';

describe('Progress', () => {
  it('progressbar tên = label, aria-valuenow', () => {
    render(<Progress label="Hoàn thành hồ sơ" value={60} />);
    const bar = screen.getByRole('progressbar', { name: 'Hoàn thành hồ sơ' });
    expect(bar).toHaveAttribute('aria-valuenow', '60');
  });

  it('nhãn luôn hiện; showValue hiện "60%"', () => {
    const { container } = render(<Progress label="Hoàn thành hồ sơ" value={60} showValue />);
    expect(container).toHaveTextContent('Hoàn thành hồ sơ');
    expect(container).toHaveTextContent('60%');
  });

  it('không showValue: không có "30%"', () => {
    const { container } = render(<Progress label="Tải ảnh lên" value={30} />);
    expect(container).not.toHaveTextContent('30%');
  });
});
