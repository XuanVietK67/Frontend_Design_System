# Calendar (`calendar`)

## Khi nào dùng

- Dùng cho màn hình quản lý sự kiện có khung giờ cụ thể: lịch hẹn khách, cuộc họp, ca làm, đào tạo và lịch nghỉ phép.
- Dùng khi người dùng cần chuyển giữa góc nhìn tuần, tháng, danh sách, lọc nhiều lịch phân màu và tìm khung giờ trống.

## Cấu thành

- **Thanh điều hướng (`calendar.tsx`):** nút "Hôm nay", hai `IconButton` lùi/tiến kỳ kèm `Tooltip`, tiêu đề kỳ `h2` (`tabIndex={-1}`), `Switch` "Hiện giờ trống" (chế độ tuần) và `Tabs` `segmented` ("Tuần", "Tháng", "Danh sách").
- **Chú giải lịch:** `<fieldset>` nhãn "Lịch" gồm `Checkbox`, chấm màu `category-1..6`, icon riêng và tên từng lịch.
- **Ba chế độ xem:** lưới tuần (07:00–20:00, chia cột tự động qua `layoutDay`, phủ khối giờ trống từ `freeSlots`), lưới tháng (`<table>` tối đa 3 sự kiện/ô + "+N sự kiện") và danh sách tuần nhóm theo ngày (`h3`).
- **Chi tiết & tạo mới:** `Sheet` phải xem chi tiết kèm `AlertDialog` xóa sự kiện; `Dialog` "Tạo sự kiện" có `Field`, `Select` và kiểm tra giờ hợp lệ.

## Hành vi

- Bỏ chọn một lịch trong chú giải sẽ ẩn mọi sự kiện của lịch đó ở cả ba chế độ xem.
- Trong chế độ Tháng, bấm "+N sự kiện" chuyển sang chế độ Tuần tại tuần chứa ngày đó.
- Tạo sự kiện hợp lệ thêm vào danh sách, tự chuyển kỳ tới ngày sự kiện và báo `toast` "Đã tạo sự kiện".
- Xóa sự kiện xác nhận bằng `AlertDialog` (tiêu điểm đầu ở "Hủy"), đóng `Sheet`, đưa tiêu điểm về `h2` kỳ và báo `toast` "Đã xóa sự kiện".

## Responsive

- Từ `lg`, bảng chú giải nằm bên trái lưới; dưới `lg`, bảng chú giải xếp phía trên và các mục tự xuống dòng.
- Tại 390px, trang không cuộn ngang; vùng `Lịch tuần` và `Lịch tháng` tự cuộn ngang trong khung chứa nhận tiêu điểm bàn phím.

## Trạng thái

- Đủ 5 trạng thái (`ready`, `loading`, `empty`, `error`, `forbidden`); thanh công cụ cùng `h1` "Lịch" và nút "Tạo sự kiện" giữ nguyên.
- Trạng thái `loading` hiển thị `Skeleton` theo bố cục chú giải và lưới tuần kèm `aria-busy="true"`.

## A11y

- Mỗi lịch dùng màu từ `--ds-category-1..6` đi kèm icon và nhãn chữ, không phân biệt chỉ bằng màu; tuần bắt đầu từ thứ Hai.
- Nút sự kiện cung cấp tên truy cập đầy đủ (tiêu đề, thứ ngày, giờ, tên lịch) qua chữ hiện kết hợp `sr-only`; ô hôm nay gắn `aria-current="date"`.
- Mọi thao tác dùng được bằng bàn phím (`Tab`, `Enter`, `Space`, `Esc`, phím mũi tên của `Tabs`), đóng `Sheet` bằng `Esc` trả tiêu điểm về nút sự kiện.

## Không nên

- Phân biệt các lịch chỉ bằng màu mà bỏ icon và tên lịch.
- Dùng màu hex hoặc class palette cố định thay cho token `--ds-category-1..6`.
- Xóa sự kiện ngay mà không xác nhận qua `AlertDialog`.

## Quy tắc liên quan

- `DS-WS-02`, `DS-WS-08`, `DS-WS-11`, `DS-WS-16`, `DS-WS-20`
- `DS-CORE-01`, `DS-CORE-10`, `DS-CORE-20`, `DS-CORE-21`, `DS-CORE-22`, `DS-CORE-32`, `DS-CORE-34`, `DS-CORE-35`, `DS-CORE-40`, `DS-CORE-60`, `DS-CORE-62`
