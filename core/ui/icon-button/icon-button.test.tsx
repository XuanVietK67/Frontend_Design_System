// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IconButton } from './icon-button';

describe('IconButton', () => {
  it('có aria-label làm tên truy cập và type="button"', () => {
    render(
      <IconButton aria-label="Sao chép liên kết">
        <svg aria-hidden="true" />
      </IconButton>,
    );
    const btn = screen.getByRole('button', { name: 'Sao chép liên kết' });
    expect(btn).toHaveAttribute('aria-label', 'Sao chép liên kết');
    expect(btn).toHaveAttribute('type', 'button');
  });

  it('thiếu aria-label là lỗi kiểu (typecheck bắt)', () => {
    // @ts-expect-error aria-label là bắt buộc
    const el = <IconButton>x</IconButton>;
    expect(el).toBeTruthy();
  });
});
