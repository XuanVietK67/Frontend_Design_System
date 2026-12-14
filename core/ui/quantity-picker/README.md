# QuantityPicker

## Khi nào dùng

- Tăng hoặc giảm số lượng nhỏ trong phạm vi xác định (số khách, số phòng, số vé) (`DS-FR-09`).

## Props

- `label`: `string` (bắt buộc) — nhãn hiển thị và tên nhóm.
- `hint`: `string` — chú thích ngắn dưới nhãn (ví dụ độ tuổi).
- `value`: `number` và `onValueChange`: `(value: number) => void`.
- `min`: `number` (mặc định `0`), `max`: `number`, `step`: `number` (mặc định `1`), `disabled`: `boolean`.

## A11y

- Khối bọc dùng `role="group"` liên kết nhãn qua `aria-labelledby` và gợi ý qua `aria-describedby`.
- Hai nút `IconButton` dùng nhãn từ `messages.quantity.decrease` / `increase`, tự `disabled` khi chạm `min` hoặc `max`, kích thước chạm `size-control-sm` (`DS-CORE-34`, `DS-FR-01`).
- Giá trị nằm trong vùng `aria-live="polite"` để trình đọc màn hình đọc số mới sau mỗi lần bấm.

## Không nên

- Dùng cho số lớn cần gõ trực tiếp như số tiền hoặc mã bưu chính (hãy dùng `Input`).
- Bỏ qua `min`/`max` khiến người dùng chọn được số âm hoặc vượt giới hạn hợp lệ.
