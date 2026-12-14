import { describe, expect, it } from 'vitest';
import { enMessages } from './en';
import { intlLocale, locale, messages } from './locale';
import { viMessages } from './vi';

type Fn = (...a: never[]) => string;
type Tree = { [k: string]: string | Fn | Tree };
type Leaf = string | Fn;

const flatten = (obj: Tree, prefix = ''): Record<string, Leaf> =>
  Object.entries(obj).reduce<Record<string, Leaf>>((acc, [k, v]) => {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'object') Object.assign(acc, flatten(v, key));
    else acc[key] = v;
    return acc;
  }, {});

const VI_STRINGS: Record<string, string> = {
  'pagination.label': 'Phân trang',
  'pagination.previous': 'Trang trước',
  'pagination.next': 'Trang sau',
  'combobox.placeholder': 'Chọn một mục',
  'combobox.searchPlaceholder': 'Tìm kiếm…',
  'combobox.empty': 'Không tìm thấy kết quả',
  'command.label': 'Bảng lệnh',
  'command.title': 'Bảng lệnh',
  'command.description': 'Tìm kiếm và thực thi nhanh lệnh bằng bàn phím.',
  'command.listLabel': 'Danh sách lệnh',
  'dialog.close': 'Đóng',
  'sheet.close': 'Đóng',
  'toast.region': 'Thông báo',
  'toast.close': 'Đóng thông báo',
  'appShell.sidebar': 'Thanh bên',
  'appShell.expandSidebar': 'Mở rộng thanh bên',
  'appShell.collapseSidebar': 'Thu gọn thanh bên',
  'appShell.mainNav': 'Điều hướng chính',
  'appShell.openNav': 'Mở menu điều hướng',
  'appShell.navTitle': 'Điều hướng',
  'appShell.breadcrumb': 'Đường dẫn',
  'appShell.search': 'Tìm kiếm hoặc chạy lệnh',
  'appShell.account': 'Tài khoản',
  'appShell.profile': 'Hồ sơ',
  'appShell.signOut': 'Đăng xuất',
  'appShell.commandTitle': 'Bảng lệnh',
  'appShell.commandDescription': 'Tìm kiếm trang hoặc thực thi nhanh thao tác bằng bàn phím.',
  'appShell.commandPlaceholder': 'Nhập lệnh hoặc tìm kiếm…',
  'appShell.commandEmpty': 'Không tìm thấy lệnh phù hợp.',
};

const VIETNAMESE = /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i;

const call = (fn: Leaf, arg: string): string =>
  typeof fn === 'function' ? (fn as unknown as (a: string) => string)(arg) : fn;

describe('core/i18n', () => {
  const vi = flatten(viMessages as unknown as Tree);
  const en = flatten(enMessages as unknown as Tree);

  it('vi và en cùng bộ key ở mọi cấp, cùng kiểu (chuỗi/hàm)', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(vi).sort());
    for (const k of Object.keys(vi)) expect(typeof en[k], k).toBe(typeof vi[k]);
    expect(typeof vi['pagination.page']).toBe('function');
    expect(typeof vi['appShell.navDescription']).toBe('function');
  });

  it('mọi giá trị vi khớp bảng nhãn', () => {
    for (const [k, v] of Object.entries(VI_STRINGS)) expect(vi[k], k).toBe(v);
    const stringKeys = Object.keys(vi).filter((k) => typeof vi[k] === 'string');
    expect(stringKeys.sort()).toEqual(Object.keys(VI_STRINGS).sort());
  });

  it('hàm: pagination.page và appShell.navDescription', () => {
    expect(call(vi['pagination.page'], '3')).toBe('Trang 3');
    expect(call(vi['appShell.navDescription'], 'Acme')).toBe('Chuyển giữa các phân hệ chính của Acme.');
    expect(call(en['pagination.page'], '3')).toBe('Page 3');
    expect(call(en['appShell.navDescription'], 'Acme')).toBe('Move between the main sections of Acme.');
  });

  it('en không chứa dấu tiếng Việt', () => {
    for (const [k, v] of Object.entries(en)) {
      const text = call(v, 'Acme');
      expect(VIETNAMESE.test(text), `${k}: ${text}`).toBe(false);
    }
  });

  it('en viết hoa đầu câu: không có chữ hoa sau ký tự đầu (trừ đối số brand)', () => {
    for (const [k, v] of Object.entries(en)) {
      const text = call(v, 'x');
      expect(text[0], k).toMatch(/[A-Z]/);
      expect(/[A-Z]/.test(text.slice(1)), `${k}: ${text}`).toBe(false);
    }
  });

  it('locale.ts của repo là bản vi', () => {
    expect(locale).toBe('vi');
    expect(intlLocale).toBe('vi-VN');
    expect(messages).toBe(viMessages);
  });
});
