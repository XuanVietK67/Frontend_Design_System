import { describe, expect, it } from 'vitest';
import { compareVi, getInitials, normalizeVi, viFilter } from './vi';

describe('compareVi', () => {
  it('sắp xếp theo bảng chữ cái tiếng Việt', () => {
    expect(['Đặng', 'Dung', 'Bình', 'Ánh', 'An'].sort(compareVi)).toEqual(['An', 'Ánh', 'Bình', 'Dung', 'Đặng']);
  });

  it('so số theo giá trị, không theo từng ký tự', () => {
    expect(compareVi('CV-9', 'CV-10')).toBeLessThan(0);
  });
});

describe('normalizeVi', () => {
  it('chữ thường, bỏ dấu, đ → d', () => {
    expect(normalizeVi('Đà Nẵng')).toBe('da nang');
    expect(normalizeVi('TP. Hồ Chí Minh')).toBe('tp. ho chi minh');
  });

  it('trim và gộp khoảng trắng', () => {
    expect(normalizeVi('  Hải   Phòng \t')).toBe('hai phong');
  });

  it('chuỗi rỗng', () => {
    expect(normalizeVi('')).toBe('');
  });
});

describe('viFilter', () => {
  it('khớp không dấu, không phân biệt hoa thường', () => {
    expect(viFilter('Đà Nẵng', 'da nang')).toBe(1);
    expect(viFilter('Đà Nẵng', 'ĐÀ')).toBe(1);
    expect(viFilter('Tạo đơn hàng', 'tao don')).toBe(1);
  });

  it('không khớp trả 0', () => {
    expect(viFilter('Đi tới cài đặt', 'tao don')).toBe(0);
  });

  it('tìm cả trong keywords', () => {
    expect(viFilter('Hà Nội', 'thu do', ['Thủ đô'])).toBe(1);
    expect(viFilter('Hà Nội', 'thu do')).toBe(0);
  });

  it('search rỗng khớp mọi mục', () => {
    expect(viFilter('Cần Thơ', '')).toBe(1);
  });
});

describe('getInitials', () => {
  it('chữ đầu của từ đầu và từ cuối, in hoa', () => {
    expect(getInitials('Nguyễn Văn An')).toBe('NA');
    expect(getInitials('Đặng Hà')).toBe('ĐH');
    expect(getInitials('Đặng Thu Hà')).toBe('ĐH');
  });

  it('một từ: một chữ in hoa', () => {
    expect(getInitials('an')).toBe('A');
  });

  it('rỗng hoặc chỉ khoảng trắng: chuỗi rỗng', () => {
    expect(getInitials('  ')).toBe('');
    expect(getInitials('')).toBe('');
  });
});
