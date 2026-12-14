// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { enMessages } from '@core/i18n/en';
import { Rating } from './rating';
import { RatingInput } from './rating-input';

describe('Rating', () => {
  it('hiện "4,86", "128 đánh giá" và chữ sr-only "Điểm 4,86 trên 5"', () => {
    const { container } = render(<Rating value={4.86} count={128} />);
    expect(container).toHaveTextContent('4,86');
    expect(container).toHaveTextContent('128 đánh giá');
    const sr = screen.getByText('Điểm 4,86 trên 5');
    expect(sr.className).toContain('sr-only');
  });
});

describe('RatingInput', () => {
  it('nhóm theo nhãn, 5 radio "1 sao".."5 sao", "4 sao" checked khi value=4', () => {
    render(<RatingInput label="Bạn thấy chuyến đi thế nào?" value={4} onValueChange={() => {}} />);
    expect(screen.getByRole('radiogroup', { name: 'Bạn thấy chuyến đi thế nào?' })).toBeInTheDocument();
    for (let n = 1; n <= 5; n++) expect(screen.getByRole('radio', { name: `${n} sao` })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(5);
    expect(screen.getByRole('radio', { name: '4 sao' })).toBeChecked();
    expect(screen.getByRole('radio', { name: '5 sao' })).not.toBeChecked();
  });
});

describe('rating.star (en)', () => {
  it('số ít và số nhiều', () => {
    expect(enMessages.rating.star(1)).toBe('1 star');
    expect(enMessages.rating.star(2)).toBe('2 stars');
  });
});
