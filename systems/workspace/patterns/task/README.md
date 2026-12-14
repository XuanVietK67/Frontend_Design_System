# Task (`task`)

## Khi nào dùng

- Dùng cho danh mục công việc, yêu cầu xử lý, đầu việc nội bộ có trạng thái tiến độ, độ ưu tiên, người phụ trách và hạn chót.
- Dùng khi người dùng cần chuyển đổi linh hoạt giữa danh sách nhóm gọn và bảng kanban theo trạng thái.

## Cấu thành

- **Danh sách và bảng (`task-list.tsx`):** thanh công cụ (`h1` "Công việc" + nút `primary` "Tạo công việc"), `Tabs` dạng `segmented` ("Danh sách" / "Bảng"), menu "Bộ lọc" (`DropdownMenuCheckboxItem`), chip lọc đang bật, hai `Select` "Nhóm theo" và "Sắp xếp theo".
- **Chi tiết (`task-detail.tsx`):** breadcrumb "Công việc" › mã, tiêu đề kèm mã và `Badge` trạng thái/ưu tiên, mô tả, danh sách hoạt động (`<ol>`), biểu mẫu bình luận tại chỗ và cột thuộc tính (`Select` "Trạng thái", "Độ ưu tiên").
- **Tiện ích (`task-utils.ts`):** `filterTasks`, `groupTasks`, `sortTasks`, `isTaskOverdue`, cùng nhãn `STATUS_LABEL` và `PRIORITY_LABEL`.

## Hành vi

- Lọc giao nhau theo trạng thái và độ ưu tiên; mỗi điều kiện đang bật hiện chip kèm nút `IconButton` bỏ lọc riêng và nút "Xóa bộ lọc".
- Chế độ "Danh sách" ẩn nhóm rỗng, hỗ trợ nhóm theo trạng thái, độ ưu tiên, người phụ trách (`compareVi`, "Chưa giao" ở cuối) hoặc không nhóm; sắp xếp theo hạn chót, độ ưu tiên hoặc ngày tạo.
- Chế độ "Bảng" luôn hiển thị đủ 4 cột trạng thái ("Nhóm theo" ẩn); thẻ đổi trạng thái qua menu "Thao tác cho `<mã>`" và báo `toast` kèm nút "Hoàn tác".
- Trang chi tiết cho phép đổi trạng thái/độ ưu tiên trực tiếp qua `Select` (báo `toast`) và gửi bình luận tại chỗ (báo lỗi và trả tiêu điểm nếu bỏ trống).

## Responsive

- Từ `lg` trở lên: trang chi tiết chia hai cột (nội dung chính 2 phần, thuộc tính 1 phần); bảng kanban hiển thị 4 cột song song.
- Tại 390px: toàn trang không cuộn ngang; bảng kanban nằm trong vùng `role="region"` tự cuộn ngang có thể nhận tiêu điểm bàn phím.

## Trạng thái

- Đủ 5 trạng thái (`ready`, `loading`, `empty`, `error`, `forbidden`) kèm trạng thái lọc không có kết quả ("Không có công việc phù hợp" + "Xóa bộ lọc").
- Thanh công cụ và `h1` giữ nguyên ở mọi trạng thái; `loading` dùng `Skeleton` đúng khung nhóm và gắn `aria-busy="true"`.

## A11y

- `TabsList` có `aria-label="Chế độ xem"`; vùng bảng kanban có `role="region"`, `aria-label="Bảng công việc"` và `tabIndex={0}`.
- Mọi `Select` và ô "Bình luận" đều có `<label>` hiển thị; công việc quá hạn luôn kèm `Badge` chữ "Quá hạn", không chỉ tô màu.
- Đổi trạng thái trên bảng dùng menu bàn phím thay vì chỉ kéo thả; mọi nút chỉ có icon đều dùng `IconButton` kèm `Tooltip`.

## Không nên

- Dùng kéo thả làm cách duy nhất để chuyển cột kanban khiến người dùng bàn phím không thao tác được.
- Bỏ nút "Hoàn tác" trên `toast` khi chuyển trạng thái nhanh hoặc mở hộp thoại xác nhận cho thao tác hoàn tác được.
- Ẩn cột rỗng ở chế độ bảng kanban hoặc thay đổi trực tiếp mảng đầu vào trong hàm lọc/sắp xếp.

## Quy tắc liên quan

- `DS-WS-02`, `DS-WS-04`, `DS-WS-06`, `DS-WS-08`, `DS-WS-11`, `DS-WS-14`, `DS-WS-16`, `DS-WS-17`
- `DS-CORE-10`, `DS-CORE-20`, `DS-CORE-21`, `DS-CORE-22`, `DS-CORE-32`, `DS-CORE-35`, `DS-CORE-40`, `DS-CORE-61`
