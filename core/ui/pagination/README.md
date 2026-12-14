# Pagination

## Khi nào dùng

- Điều hướng từng trang dữ liệu tại chỗ phía dưới bảng hoặc danh sách dài.

## Props

- `page`: `number` — số trang hiện tại (bắt đầu từ `1`).
- `pageCount`: `number` — tổng số trang.
- `onPageChange`: `(page: number) => void` — hàm gọi khi người dùng chuyển trang.

## A11y

- Đặt trong `<nav aria-label="Phân trang">`.
- Nút "Trang trước" / "Trang sau" tự vô hiệu ở trang đầu và trang cuối.
- Mỗi nút số có `aria-label="Trang N"`; trang đang chọn có `aria-current="page"`; dấu `…` gắn `aria-hidden="true"`.

## Không nên

- Thay đổi số lượng ô trang giữa các bước gây nhảy bố cục (thành phần luôn cố định 7 ô khi `pageCount > 7`).
- Dùng cho tải vô hạn (infinite scroll) hoặc luồng nhiều bước (wizard).
