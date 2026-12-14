# Steps

## Khi nào dùng

- Hiển thị vị trí hiện tại trong quy trình gồm nhiều bước rõ ràng như đặt chỗ, thanh toán hoặc xác minh tài khoản (`DS-FR-12`).

## Props

- `steps`: `readonly { label: string; description?: string }[]` — danh sách các bước theo thứ tự.
- `current`: `number` — chỉ số bước hiện tại (bắt đầu từ `0`).
- `label`: `string` — nhãn ngữ nghĩa cho `<nav aria-label>`.

## A11y

- Dùng thẻ `<nav aria-label>` bọc danh sách có thứ tự `<ol>`/`<li>`.
- Bước hiện tại gắn `aria-current="step"`; các bước đã hoàn thành hiển thị biểu tượng check kèm nhãn `sr-only` từ `messages.steps.completed` (`DS-CORE-35`).
- Tự chuyển bố cục dọc dưới `sm` và ngang từ `sm`; nhãn dài xuống dòng tự nhiên (`DS-CORE-52`).

## Không nên

- Dùng `Steps` thay cho thanh điều hướng trang (`Tabs`) khi các mục không có thứ tự tuần tự.
- Đặt quá nhiều bước (trên 5 bước) gây chật hàng ngang trên màn hình vừa.
