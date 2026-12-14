# Danh mục hệ thống thiết kế (Catalog)

Dành cho agent lập kế hoạch chọn đúng **một** design system và các pattern đi kèm cho từng product repo. Thư mục mẫu `systems/_template/` chỉ dùng để tạo system mới, không cài cho product.

## Ba câu hỏi chọn

1. **Người dùng là khách hàng cuối hay người vận hành?**
   - **Người vận hành nội bộ** (admin, CRM, vận hành, tài chính, công cụ dev) → xét `workspace`.
   - **Khách hàng cuối** (ứng dụng tiêu dùng, đặt chỗ, dịch vụ, lập kế hoạch cá nhân, nội dung nhẹ) → xét `friendly`.
   - **Product có cả phía khách hàng cuối và phía vận hành:** đánh giá từng phía riêng — phía vận hành dùng `workspace`, phía khách hàng cuối dùng `friendly`.
2. **Product có ảnh / illustration riêng không?**
   - **Không** (chủ yếu là bảng, biểu mẫu, số liệu, icon) → hợp với `workspace`.
   - **Có và lấy ảnh làm chủ đạo** → hợp với `friendly`.
3. **Đơn vị làm việc chính là gì?**
   - Đối chiếu với cột **Đơn vị làm việc** ở bảng **Pattern dùng kèm** để chọn các mã pattern cần cài (có thể chọn nhiều, hoặc không chọn pattern nào nếu chỉ cần `core/ui`).
   - **Khi nào chọn `app-shell`:** mọi product `workspace` có nhiều màn hình đều cần khung quản trị (`app-shell`); chỉ bỏ qua khi chỉ là một màn hình đơn lẻ được nhúng.

## Hệ thống thiết kế (Systems)

| Mã | Hợp với | Không dùng khi | Mật độ | Cần asset | Đặc tả |
|---|---|---|---|---|---|
| `workspace` | Người vận hành nội bộ (admin, CRM, vận hành, tài chính, công cụ dev). Có component core và 7 pattern | Khách hàng cuối, trang marketing, product lấy ảnh làm chủ đạo | `compact` mặc định + `comfortable` | Không cần asset riêng (icon `lucide-react`, font Inter tự host) | `systems/workspace/DESIGN.md` |
| `friendly` | Khách hàng cuối, đặt chỗ, dịch vụ, lập kế hoạch cá nhân, nội dung nhẹ. Có component core, pattern ở #6 | Bảng dữ liệu dày, công cụ vận hành nội bộ | Một mức, mobile-first (chạm 44px, chữ 16px) | Ảnh sản phẩm (có `ImagePlaceholder` khi chưa có), font Plus Jakarta Sans tự host | `systems/friendly/DESIGN.md` |

## Pattern dùng kèm

| Đơn vị làm việc | Mã pattern | System | Trang demo |
|---|---|---|---|
| Khung ứng dụng quản trị (thanh bên, header, bảng lệnh) | `app-shell` | `workspace` | `patterns/app-shell` |
| Bản ghi có hồ sơ (khách hàng, công ty, nhà cung cấp) | `record` | `workspace` | `patterns/record-list`, `patterns/record-detail` |
| Việc có người phụ trách, hạn, trạng thái (công việc, đầu việc) | `task` | `workspace` | `patterns/task-list`, `patterns/task-detail` |
| Khoản tiền có trạng thái (đơn hàng, hóa đơn, giao dịch) | `transaction` | `workspace` | `patterns/transaction-overview`, `patterns/transaction-detail` |
| Hội thoại, ticket cần phản hồi và phân công | `inbox` | `workspace` | `patterns/inbox` |
| Sự kiện có khung giờ (lịch hẹn, ca làm, lịch học) | `calendar` | `workspace` | `patterns/calendar` |
| Yêu cầu cần người duyệt theo chính sách (đề nghị chi, nghỉ phép) | `approval` | `workspace` | `patterns/approval-queue`, `patterns/approval-detail` |

## Mã quy tắc DS

- Mã `DS-CORE-xx` nằm trong `core/RULES.md`, mã `DS-WS-xx` / `DS-FR-xx` nằm trong `systems/<id>/DESIGN.md`; mỗi quy tắc một dòng bắt đầu bằng `- **DS-…**`.
- Liệt kê nhanh bằng `grep -n '^- \*\*DS-' <file>` thay vì đọc cả file.

## Cài đặt vào product

```bash
node <repo-ds>/scripts/install-ds.mjs <system> <product> --patterns app-shell,record [--locale en|vi]
```

Bỏ `--patterns` ở lần đầu nếu chỉ cần `core/ui` và tokens. Mặc định `--locale vi`; product có nội dung tiếng Anh chọn `--locale en`. Xem quy trình đầy đủ cho từng bước tại `docs/agent-guide.md`.
