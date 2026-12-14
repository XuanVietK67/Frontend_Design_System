# Chip

## Khi nào dùng

- Bộ lọc nhanh chọn một hoặc nhiều điều kiện trên đầu danh sách hoặc trong bộ lọc (`DS-FR-10`).

## Props

- `ChipGroup`: `type: 'single' | 'multiple'`, `label: string` (nhãn `aria-label` của nhóm), `value`, `defaultValue`, `onValueChange`, cùng các prop của `radix-ui` `ToggleGroup.Root`.
- `Chip`: `value: string`, `disabled?: boolean`, `children: ReactNode`.
- Ở chế độ `single`, bỏ chọn mục đang chọn bị chặn để luôn giữ một lựa chọn hợp lệ.

## A11y

- Dựng trên `radix-ui` `ToggleGroup`: chế độ `multiple` dùng `aria-pressed`, chế độ `single` dùng `role="radio"` và `aria-checked`, hỗ trợ phím mũi tên và `Space` (`DS-CORE-32`).
- Mục đang chọn hiển thị biểu tượng check cùng nền `surface-selected` và viền `text` (không truyền đạt chỉ bằng màu, `DS-CORE-35`).
- Cuộn ngang gọn ở mobile bằng `scrollbar-none` và xuống dòng từ `md` (`DS-CORE-40`).

## Không nên

- Dùng `Chip` để hiển thị trạng thái chỉ đọc (hãy dùng `Badge`).
- Dùng `Chip` để chuyển tab nội dung chính (hãy dùng `Tabs`).
