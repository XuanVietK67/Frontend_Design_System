// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Field } from './field';

describe('Field', () => {
  it('getByLabelText ra control', () => {
    render(<Field label="Tên khách hàng">{(p) => <input {...p} />}</Field>);
    expect(screen.getByLabelText(/Tên khách hàng/)).toBeInstanceOf(HTMLInputElement);
  });

  it('required: có "*" aria-hidden và control required', () => {
    const { container } = render(
      <Field label="Tên khách hàng" required>
        {(p) => <input {...p} />}
      </Field>,
    );
    const star = container.querySelector('span[aria-hidden="true"]');
    expect(star).not.toBeNull();
    expect(star).toHaveTextContent('*');
    expect(screen.getByLabelText(/Tên khách hàng/)).toBeRequired();
  });

  it('hint và error: aria-describedby chứa cả hai id, aria-invalid="true"', () => {
    render(
      <Field label="Số điện thoại" hint="Ví dụ: 0901234567" error="Số điện thoại cần 10 chữ số">
        {(p) => <input {...p} />}
      </Field>,
    );
    const input = screen.getByLabelText(/Số điện thoại/);
    expect(input).toHaveAttribute('aria-invalid', 'true');
    const ids = (input.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
    expect(ids).toHaveLength(2);
    const texts = ids.map((id) => document.getElementById(id)?.textContent ?? '');
    expect(texts.some((t) => t.includes('Ví dụ: 0901234567'))).toBe(true);
    expect(texts.some((t) => t.includes('Số điện thoại cần 10 chữ số'))).toBe(true);
  });

  it('chỉ hint: describedby có hint, không aria-invalid', () => {
    render(
      <Field label="Email khách hàng" hint="Ví dụ: an.nguyen@congty.vn">
        {(p) => <input {...p} />}
      </Field>,
    );
    const input = screen.getByLabelText(/Email khách hàng/);
    expect(input).not.toHaveAttribute('aria-invalid');
    const id = input.getAttribute('aria-describedby');
    expect(id).toBeTruthy();
    expect(document.getElementById(id!)).toHaveTextContent('Ví dụ: an.nguyen@congty.vn');
  });

  it('không lỗi, không hint: không aria-invalid, không aria-describedby', () => {
    render(<Field label="Ghi chú">{(p) => <input {...p} />}</Field>);
    const input = screen.getByLabelText(/Ghi chú/);
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).not.toHaveAttribute('aria-describedby');
  });

  it('id tùy chọn được dùng cho control', () => {
    render(
      <Field label="Tên khách hàng" id="ten-kh">
        {(p) => <input {...p} />}
      </Field>,
    );
    expect(screen.getByLabelText(/Tên khách hàng/)).toHaveAttribute('id', 'ten-kh');
  });
});
