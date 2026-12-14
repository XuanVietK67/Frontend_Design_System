# Rating

## Khi nào dùng

- `Rating`: hiển thị điểm trung bình kèm số lượt đánh giá trên thẻ sản phẩm hoặc trang chi tiết (`DS-FR-09`).
- `RatingInput`: cho phép người dùng chọn mức đánh giá theo thang sao bằng chuột, cảm ứng hoặc bàn phím.

## Props

- `Rating`: `value: number`, `max?: number` (mặc định `5`), `count?: number`, `size?: 'sm' | 'md'`.
- `RatingInput`: `value: number`, `onValueChange: (value: number) => void`, `label: string`, `max?: number` (mặc định `5`), `disabled?: boolean`.

## A11y

- `Rating` ẩn icon và số khỏi trình đọc màn hình bằng `aria-hidden`, đồng thời cung cấp chuỗi đọc đầy đủ `sr-only` từ `messages.rating.score`.
- `RatingInput` dựng trên `radix-ui` `RadioGroup` với 5 mục `role="radio"` tên `messages.rating.star(n)`, hỗ trợ phím mũi tên và focus outline rõ ràng (`DS-CORE-31`, `DS-CORE-32`).

## Không nên

- Chỉ hiển thị biểu tượng sao mà bỏ qua điểm số và số lượt đánh giá (`DS-FR-09`).
- Dùng `RatingInput` khi chỉ cần hiển thị điểm chỉ đọc (hãy dùng `Rating`).
