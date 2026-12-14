# DatePicker

## Khi nào dùng

- Chọn một ngày (`DatePicker`) hoặc khoảng ngày nhận/trả (`DateRangePicker`) trong biểu mẫu đặt chỗ và lịch hẹn (`DS-FR-09`).
- Dùng `Calendar` trực tiếp khi cần hiển thị lịch nội tuyến không qua lớp nổi.

## Props

- `Calendar`: nhận toàn bộ prop của `DayPicker` (`react-day-picker` v9), mặc định chọn locale `vi`/`enUS` theo cấu hình đã cài và bắt đầu tuần từ thứ Hai với `vi`.
- `DatePicker`: `value?: Date`, `onValueChange?`, `placeholder?`, `disabled?: boolean | Matcher | Matcher[]`, `disabledDates?`, `defaultMonth?`, `id`, `required`, cùng các thuộc tính `aria-*` từ `Field`.
- `DateRangePicker`: cùng API với `value?: DateRange` (`{ from?, to? }`); định dạng khoảng `a – b` qua `formatDate`.

## A11y

- Nút mở là `Button` `outline` nối với `<label>` của `Field` qua `id`, mang `aria-haspopup="dialog"` và `aria-expanded`.
- Lớp nổi Radix `Popover` có `aria-label` theo `messages.datePicker.dialogLabel`; khi mở tự đưa focus vào ngày đang chọn hoặc ngày đầu tiên chọn được.
- Hỗ trợ phím mũi tên chọn ngày, `Enter` xác nhận (khoảng đóng khi đủ hai đầu), `Esc` đóng và trả focus về nút mở (`DS-CORE-32`).
- Mỗi ô ngày dùng kích thước `size-control-sm` đảm bảo vùng chạm đủ lớn (`DS-CORE-34`, `DS-FR-01`).

## Không nên

- Import CSS mặc định của `react-day-picker` hoặc import `date-fns` trực tiếp.
- Cho phép chọn ngày không khả dụng thay vì đánh dấu `disabled` (`DS-FR-09`).
