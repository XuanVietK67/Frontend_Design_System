# Pattern đặc thù của system (`patterns/`)

Thư mục này chứa các pattern giao diện gắn với system hiện tại (ví dụ: khung ứng dụng, thanh lọc dữ liệu, trang danh sách đủ 4 trạng thái).

## Quy ước thêm pattern

1. Mọi pattern phải dùng component trong `core/ui` và semantic token từ `core/tokens/contract.md`.
2. **Quy ước tên file demo:** mọi file có từ `demo` tách bởi đầu/cuối tên, `.` hoặc `-` (regex `/(^|[.-])demo([.-]|$)/`, ví dụ `demo.ts`, `demo-shell.tsx`, `demo-data.ts`, `*.demo.tsx`) đều là file demo và không được `scripts/install-ds.mjs` cài vào product. File không-demo tuyệt đối không import file demo.
3. **Tách kiểu dùng chung và dữ liệu mẫu:** đặt kiểu trạng thái dùng chung trong `status.ts` (được cài sang product) và dữ liệu mẫu demo trong `demo-data.ts` (chỉ file demo dùng).
4. **Không import chéo pattern:** file không-demo của pattern này không được import từ thư mục pattern khác để product cài độc lập từng pattern qua `--patterns`.
5. Thêm file demo theo mẫu `patterns/**/<stem>.demo.tsx` với cấu trúc sau để Playground và e2e tự động nạp tại `?page=patterns/<stem>`:

```tsx
export const title = 'Tên pattern bằng tiếng Việt';

export default function PatternDemo() {
  return <section>...</section>;
}
```
