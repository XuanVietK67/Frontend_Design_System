# Thư mục component dùng chung (`core/ui`)

Thư mục này chứa các component UI dùng chung cho mọi design system trong repo (xây dựng trên nền Radix / shadcn/ui ở issue tiếp theo).

## Nguyên tắc

- Chỉ dùng các token ngữ nghĩa đã khai báo trong `core/tokens/contract.md` (qua class Tailwind sinh từ `core/tokens/theme.css` hoặc `var(--ds-…)`).
- Tuân thủ đầy đủ quy tắc trong `core/RULES.md` (không mã màu literal, không giá trị arbitrary Tailwind, đạt WCAG 2.2 AA).
- Không chứa màu thương hiệu hay phong cách riêng của từng system; mọi khác biệt giao diện đi qua `systems/<id>/tokens.css`.

## Quy ước trang demo cho Playground

Mỗi component đặt trong `core/ui/` cần có ít nhất một file demo theo mẫu `core/ui/**/<stem>.demo.tsx` để Playground và bộ kiểm thử e2e tự động nhận diện tại đường dẫn `?page=ui/<stem>`:

```tsx
export const title = 'Tên component bằng tiếng Việt';

export default function ComponentDemo() {
  return <div>...</div>;
}
```
