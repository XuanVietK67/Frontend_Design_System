# Approval (`approval`)

## Khi nào dùng

- Dùng cho quy trình xét duyệt yêu cầu có chính sách rõ ràng như đề nghị chi, tạm ứng, mua sắm hoặc đề xuất nghỉ phép.
- Dùng khi người duyệt cần rà soát hàng đợi chờ xử lý, đối chiếu điều kiện chính sách, ghi lý do ngoại lệ hoặc từ chối và lưu vết lịch sử.

## Cấu thành

- **Hàng đợi (`approval-queue.tsx`):** `Tabs` `segmented` lọc theo trạng thái ("Chờ duyệt", "Đã duyệt", "Đã từ chối"), dòng tóm tắt tổng tiền chờ duyệt và `Table` "Danh sách đề nghị chi" sắp cũ trước.
- **Chi tiết (`approval-detail.tsx`):** thanh tiêu đề có trạng thái (`Badge`), số tiền và hai nút "Duyệt" (`primary`) / "Từ chối" (`secondary`); khối "Điều kiện chính sách", "Thông tin đề nghị" (`dl`), "Chứng từ" và cột "Lịch sử" (`<ol>`).
- **Hộp thoại quyết định (`Dialog`):** ghi chú không bắt buộc khi duyệt đạt chính sách; bắt buộc nhập lý do khi từ chối hoặc duyệt ngoài chính sách.

## Hành vi

- Ba điều kiện chính sách (`evaluatePolicy`) đánh giá tự động: trong hạn mức bộ phận, có chứng từ đính kèm và gửi trong 30 ngày kể từ ngày chi.
- Bấm "Duyệt" trên đề nghị có điều kiện không đạt hoặc bấm "Từ chối" đều bắt buộc nhập lý do; để trống báo lỗi ngay dưới ô nhập và giữ tiêu điểm.
- Sau khi xác nhận, `Badge` cập nhật, hai nút hành động ẩn đi, lịch sử thêm mục mới lên đầu kèm người thực hiện, thời điểm và lý do, hiện `toast` và liên kết "Đề nghị chờ duyệt tiếp theo" nếu còn.

## Responsive

- Trang chi tiết chia 2 cột từ `lg` (nội dung chính bên trái, lịch sử bên phải) và xếp dọc một cột dưới `lg`.
- Tại 390px, toàn trang không cuộn ngang; bảng hàng đợi tự cuộn ngang trong khung chứa của nó.

## Trạng thái

- Hàng đợi có đủ 5 trạng thái (`ready`, `loading`, `empty`, `error`, `forbidden`); tiêu đề `h1` "Phê duyệt" giữ nguyên ở mọi trạng thái.
- Trạng thái `loading` dùng `Skeleton` mô phỏng thanh lọc và bảng kèm `aria-busy="true"`; mỗi tab rỗng hiển thị thông báo cụ thể.

## A11y

- Mỗi điều kiện chính sách hiển thị kèm chữ "Đạt" hoặc "Không đạt" cùng icon, không chỉ dựa vào màu sắc.
- Lịch sử dùng `<ol>` mới nhất ở trên với `<time dateTime>`; sau khi duyệt hoặc từ chối, tiêu điểm chuyển về `h1` của trang chi tiết.
- Ô lý do dùng `Field` có `<label>`, `aria-invalid` và `aria-describedby` khi có lỗi.

## Không nên

- Cho phép từ chối hoặc duyệt đề nghị vi phạm chính sách mà không yêu cầu ghi lý do.
- Ẩn lịch sử quyết định hoặc bỏ thời điểm, người duyệt khỏi từng mốc.
- Dùng cùng lúc hai nút biến thể `primary` cho "Duyệt" và "Từ chối".

## Quy tắc liên quan

- `DS-WS-02`, `DS-WS-04`, `DS-WS-05`, `DS-WS-06`, `DS-WS-11`, `DS-WS-16`, `DS-WS-17`, `DS-WS-21`
- `DS-CORE-10`, `DS-CORE-20`, `DS-CORE-21`, `DS-CORE-22`, `DS-CORE-32`, `DS-CORE-35`, `DS-CORE-40`, `DS-CORE-53`
