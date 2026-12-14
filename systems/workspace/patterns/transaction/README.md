# Transaction (`transaction`)

## Khi nào dùng

- Dùng cho màn hình theo dõi dòng tiền, doanh thu, đơn hàng, hóa đơn hoặc giao dịch có số liệu tổng quan theo kỳ và danh sách chi tiết.
- Dùng khi cần trang chi tiết đơn hàng có bảng sản phẩm, lịch sử chuyển trạng thái và ghi chú nội bộ tại chỗ.

## Cấu thành

- **Tổng quan (`transaction-overview.tsx`):** thanh công cụ (`h1` "Đơn hàng", nhãn kỳ "30 ngày qua", nút `primary` "Tạo đơn hàng"), 4 thẻ chỉ số (`dl`), biểu đồ doanh thu (`RevenueChart`), bảng "Đơn hàng gần đây" và `Pagination`.
- **Biểu đồ (`revenue-chart.tsx`):** file duy nhất import `recharts` (`AreaChart` trong `ResponsiveContainer`), bọc `<figure>` có `figcaption`, khung `role="img"` kèm tóm tắt và `<details>` bảng số liệu 30 ngày.
- **Chi tiết (`transaction-detail.tsx`):** tiêu đề "Đơn hàng `<mã>`", `Badge` trạng thái, nút "In hóa đơn" (`secondary`), nút "Hoàn tiền" (`danger` → `AlertDialog`), bảng "Sản phẩm", "Thông tin đơn hàng", "Lịch sử trạng thái" (`<ol>`) và "Ghi chú".

## Hành vi

- Các chỉ số dùng `formatVnd`, `formatNumber`, `formatPercent` với `tabular-nums`; mỗi chỉ số có `Badge` biến động kèm chữ ẩn `sr-only` "so với 30 ngày trước".
- Bảng "Đơn hàng gần đây" phân trang cục bộ qua `Pagination`; liên kết mã đơn mở trang chi tiết.
- "Hoàn tiền" mở `AlertDialog` xác nhận (tiêu điểm đầu ở "Hủy"); xác nhận chuyển trạng thái thành "Đã hoàn tiền", thêm mốc đầu lịch sử và báo `toast`.
- Biểu mẫu "Ghi chú mới" thêm ghi chú lên đầu danh sách (tác giả "Bạn") và báo `toast`; bỏ trống sẽ báo lỗi ngay dưới trường và trả tiêu điểm về ô nhập.

## Responsive

- Lưới 4 chỉ số chia 4 cột từ `lg`, 2 cột từ `sm` và 1 cột dưới `sm`; trang chi tiết chia 2 cột từ `lg` và xếp dọc dưới `lg`.
- Tại 390px: toàn trang không cuộn ngang; các bảng dữ liệu tự cuộn ngang trong khung chứa riêng, biểu đồ co giãn theo khung.

## Trạng thái

- Đủ 5 trạng thái (`ready`, `loading`, `empty`, `error`, `forbidden`) áp dụng đồng thời cho cả ba khối: chỉ số, biểu đồ và bảng.
- Thanh công cụ và `h1` giữ nguyên ở mọi trạng thái; `loading` hiển thị `Skeleton` đủ 3 khối và gắn `aria-busy="true"`.

## A11y

- Biểu đồ đặt `accessibilityLayer={false}`, mọi màu lấy từ `var(--ds-…)`, có tóm tắt bằng chữ qua `role="img"` + `aria-label` và bảng số liệu mở được (`<details>`).
- Lịch sử trạng thái dùng `<ol>` mới nhất ở trên với `<time dateTime>`; `AlertDialog` hoàn tiền luôn đưa tiêu điểm ban đầu vào "Hủy".
- Ô "Ghi chú mới" dùng `Field` có `<label>`, `aria-invalid` và `aria-describedby` khi lỗi.

## Không nên

- Import `recharts` ở bất kỳ thư mục nào ngoài `transaction/` hoặc dùng màu hex mặc định của thư viện biểu đồ.
- Chỉ truyền đạt số liệu biểu đồ qua tooltip hover mà không có bảng số liệu thay thế.
- Cho phép hoàn tiền ngay khi bấm nút mà không xác nhận bằng `AlertDialog`.

## Quy tắc liên quan

- `DS-WS-02`, `DS-WS-04`, `DS-WS-05`, `DS-WS-06`, `DS-WS-11`, `DS-WS-15`, `DS-WS-16`, `DS-WS-17`
- `DS-CORE-01`, `DS-CORE-10`, `DS-CORE-20`, `DS-CORE-21`, `DS-CORE-22`, `DS-CORE-41`, `DS-CORE-53`, `DS-CORE-60`, `DS-CORE-62`
