# Pattern đặc thù của system (`patterns/`)

Thư mục này chứa các pattern giao diện gắn với system hiện tại (ví dụ: khung ứng dụng, thanh lọc dữ liệu, trang danh sách đủ 4 trạng thái).

## Quy ước thêm pattern

1. Mọi pattern phải dùng component trong `core/ui` và semantic token từ `core/tokens/contract.md`.
2. Thêm file demo theo mẫu `patterns/**/<stem>.demo.tsx` với cấu trúc sau để Playground và e2e tự động nạp tại `?page=patterns/<stem>`:

```tsx
export const title = 'Tên pattern bằng tiếng Việt';

export default function PatternDemo() {
  return <section>...</section>;
}
```
