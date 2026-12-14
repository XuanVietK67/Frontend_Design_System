// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ImageCard } from './image-card';

const title = 'Nhà gỗ ven hồ Tuyền Lâm';

describe('ImageCard', () => {
  it('link tên = title trỏ href', () => {
    render(<ImageCard href="/cho-o/1" title={title} />);
    expect(screen.getByRole('link', { name: title })).toHaveAttribute('href', '/cho-o/1');
  });

  it('không image: có placeholder, không <img>', () => {
    const { container } = render(<ImageCard href="/x" title={title} tone={3} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('[class*="bg-category-3-surface"]')).not.toBeNull();
  });

  it('có image: <img> với alt', () => {
    render(<ImageCard href="/x" title={title} image={{ src: '/a.jpg', alt: 'Nhà gỗ bên hồ' }} />);
    const img = screen.getByRole('img', { name: 'Nhà gỗ bên hồ' });
    expect(img.tagName).toBe('IMG');
    expect(img).toHaveAttribute('src', '/a.jpg');
  });

  it('favorite: tên "Lưu <title> vào yêu thích", aria-pressed đúng, bấm gọi onPressedChange(!pressed)', async () => {
    const onPressedChange = vi.fn();
    const { rerender } = render(
      <ImageCard href="/x" title={title} favorite={{ pressed: false, onPressedChange }} />,
    );
    const btn = screen.getByRole('button', { name: `Lưu ${title} vào yêu thích` });
    expect(btn).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(btn);
    expect(onPressedChange).toHaveBeenLastCalledWith(true);

    rerender(<ImageCard href="/x" title={title} favorite={{ pressed: true, onPressedChange }} />);
    const on = screen.getByRole('button', { name: `Lưu ${title} vào yêu thích` });
    expect(on).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(on);
    expect(onPressedChange).toHaveBeenLastCalledWith(false);
  });
});
