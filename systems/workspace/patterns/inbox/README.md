# Inbox (`inbox`)

## Khi nào dùng

- Dùng cho màn hình xử lý hội thoại, yêu cầu hỗ trợ hoặc ticket từ nhiều kênh (email, chat, biểu mẫu).
- Dùng khi nhân viên cần vừa đọc luồng trao đổi, vừa xem ngữ cảnh khách hàng và thao tác nhanh bằng bàn phím.

## Cấu thành

- **Thanh công cụ:** `h1` "Hộp thư" và nút `secondary` "Phím tắt" mở `Dialog` danh sách phím tắt (không đặt nút `primary` ở toolbar).
- **Cột danh sách (`h2` "Danh sách hội thoại"):** `Tabs` `segmented` ("Đang mở", "Đã đóng"), danh sách nút hội thoại hiển thị khách hàng, chủ đề, trích tin cuối, thời gian, kênh bằng chữ và `Badge` "Chưa đọc".
- **Cột hội thoại (`h2` chủ đề):** thông tin kênh, `Badge` trạng thái, `DropdownMenu` "Phân công", nút "Đóng hội thoại" / "Mở lại hội thoại", luồng tin `<ol>` và khung soạn thảo mở rộng được.
- **Cột ngữ cảnh (`h2` "Ngữ cảnh khách hàng"):** `Avatar`, `<dl>` thông tin liên hệ, nhãn `Badge`, danh sách "Hội thoại gần đây" và liên kết "Mở hồ sơ khách hàng".

## Hành vi

- Chọn hội thoại chưa đọc sẽ tự đánh dấu đã đọc; phân công nhân viên báo `toast` tên hội thoại và người nhận.
- Đóng hội thoại chuyển mục khỏi tab "Đang mở", chọn mục kề và hiện `toast` có nút "Hoàn tác".
- Khung soạn hỗ trợ chuyển "Trả lời" / "Ghi chú nội bộ", mở rộng chiều cao gấp ≥ 3 lần, kiểm tra nội dung rỗng và gửi bằng `Ctrl/⌘ + Enter`.
- Phím tắt một ký tự (`J`/`K`, `R`, `N`, `A`, `E`, `?`) hoạt động khi tiêu điểm nằm trong vùng hộp thư và không ở ô nhập liệu.

## Responsive

- Từ `xl`, ba cột hiển thị đồng thời với chiều cao theo viewport và mỗi cột tự cuộn dọc độc lập.
- Dưới `xl` (bao gồm 390px), hiển thị từng màn theo thứ tự danh sách → hội thoại → ngữ cảnh, kèm nút quay lại và chuyển tiêu điểm tới `h2` màn mới.

## Trạng thái

- Đủ 5 trạng thái (`ready`, `loading`, `empty`, `error`, `forbidden`); thanh công cụ cùng `h1` "Hộp thư" và nút "Phím tắt" giữ nguyên.
- Trạng thái `loading` dùng `Skeleton` ba cột kèm `aria-busy="true"`; tab không có mục hiển thị thông báo trống riêng.

## A11y

- Ghi chú nội bộ dùng nền `status-warning-surface` kèm `Badge` chữ "Ghi chú nội bộ" và chữ phụ giải thích phạm vi hiển thị.
- Phím tắt gắn trên phần tử gốc của pattern (không gắn `document`), bỏ qua khi đang gõ bộ gõ hoặc ở ô nhập; nút hành động có `aria-keyshortcuts`.
- Vùng luồng tin có `role="region"`, `aria-label="Nội dung hội thoại"` và `tabIndex={0}`; đóng `Dialog` "Phím tắt" trả tiêu điểm về phần tử trước đó.

## Không nên

- Gắn phím tắt một ký tự lên `document` hoặc chạy phím tắt khi người dùng đang gõ trong ô nhập.
- Phân biệt ghi chú nội bộ chỉ bằng màu nền mà bỏ nhãn chữ "Ghi chú nội bộ".
- Nén cả ba cột cạnh nhau ở màn hình hẹp gây cuộn ngang trang.

## Quy tắc liên quan

- `DS-WS-02`, `DS-WS-06`, `DS-WS-07`, `DS-WS-08`, `DS-WS-11`, `DS-WS-16`, `DS-WS-18`, `DS-WS-19`
- `DS-CORE-10`, `DS-CORE-11`, `DS-CORE-20`, `DS-CORE-21`, `DS-CORE-32`, `DS-CORE-35`, `DS-CORE-40`, `DS-CORE-61`
