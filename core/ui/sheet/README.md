# Sheet

## Khi nào dùng

- Hiển thị bảng chi tiết bản ghi, nhật ký hoạt động hoặc bộ lọc nâng cao trượt từ cạnh phải/trái mà vẫn giữ ngữ cảnh trang phía sau.
- Dùng `side="bottom"` (bottom sheet) dưới `md` cho bộ lọc và lựa chọn bổ sung thay vì hộp thoại giữa màn (`DS-FR-07`).
- Dùng thay `Dialog` khi nội dung dài, có nhiều mục cần cuộn dọc.

## Props

- `Sheet`, `SheetTrigger`, `SheetClose`, `SheetPortal`, `SheetOverlay`, `SheetHeader`, `SheetFooter`, `SheetTitle`, `SheetDescription`.
- `SheetContent`: `side?: 'right' | 'left' | 'bottom'` (mặc định `'right'`), `showCloseButton?: boolean` (mặc định `true`), `closeLabel?: string` (mặc định theo locale đã cài).
- `right`/`left` có chiều rộng `w-full max-w-md`; `bottom` nằm sát đáy (`max-h-5/6 rounded-t-xl`), căn giữa từ `md` (`md:max-w-lg`) và có thanh kéo trang trí `aria-hidden` (không kéo để đóng).

## A11y

- Dựng trên Radix `Dialog`: khóa focus bên trong, đóng bằng phím `Esc` và trả focus về nút mở (`DS-CORE-32`).
- Luôn đi kèm `SheetTitle` và `SheetDescription` (hoặc đặt `aria-describedby={undefined}`).
- Nút đóng dùng `IconButton` với `aria-label` theo locale đã cài, hiển thị ở góc trên phải nhưng đứng cuối thứ tự Tab theo chủ ý để focus ban đầu rơi vào trường đầu tiên.

## Không nên

- Dùng `Sheet` cho xác nhận hành động xóa — hãy dùng `AlertDialog` (`DS-CORE-60`).
- Mở chồng nhiều `Sheet` cùng lúc che mất ngữ cảnh chính.
- Đặt quá nhiều nút `primary` trong chân ngăn (`DS-WS-02`).
