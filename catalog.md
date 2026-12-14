# Danh mục hệ thống thiết kế (Catalog)

Bảng này giúp agent lập kế hoạch chọn đúng **một** design system và các pattern phù hợp cho từng kho sản phẩm. Thư mục mẫu `systems/_template/` chỉ dùng để khởi tạo system mới và kiểm thử nền tảng nên không liệt kê tại đây.

## Hệ thống thiết kế (Systems)

| Mã system | Phù hợp với | Tông và mật độ | Đặc tả | Trạng thái |
|---|---|---|---|---|
| `workspace` | Admin, CRM, vận hành, tài chính, công cụ lập trình viên | Trung tính, một màu nhấn; compact mặc định + comfortable | `systems/workspace/DESIGN.md` | Có component core và 4 pattern |

## Pattern dùng kèm

| Mã pattern | Thuộc system | Tình huống sử dụng | Trang demo |
|---|---|---|---|
| `app-shell` | `workspace` | Khung ứng dụng quản trị: thanh bên thu gọn, header, breadcrumb, bảng lệnh `Ctrl`/`⌘`+`K` | `patterns/app-shell` |
| `record` | `workspace` | Khách hàng, công ty, hồ sơ: bảng nhiều cột, sắp xếp, chọn nhiều, sửa tại chỗ, xem nhanh | `patterns/record-list`, `patterns/record-detail` |
| `task` | `workspace` | Công việc, đầu việc: danh sách nhóm, bảng kanban, bộ lọc, sắp xếp và bình luận | `patterns/task-list`, `patterns/task-detail` |
| `transaction` | `workspace` | Đơn hàng, giao dịch, hóa đơn: chỉ số tổng quan, biểu đồ doanh thu, lịch sử trạng thái | `patterns/transaction-overview`, `patterns/transaction-detail` |

## Cách chọn

1. Đọc nhu cầu sản phẩm và chọn đúng một system trong bảng **Hệ thống thiết kế** dựa trên nhóm bài toán và mật độ thông tin.
2. Mở `systems/<id>/DESIGN.md` và `core/RULES.md` để nắm quy tắc chung (`DS-CORE-xx`) cùng quy tắc riêng của system.
3. Chọn các pattern liên quan trong bảng **Pattern dùng kèm** và dùng lại component sẵn có từ `core/ui/`.
