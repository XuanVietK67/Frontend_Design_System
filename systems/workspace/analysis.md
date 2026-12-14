# Phân tích tham chiếu — `workspace`

> File này là nơi duy nhất trong `systems/workspace/` nhắc tên sản phẩm tham chiếu để lưu cơ sở thiết kế trước khi trừu tượng hóa vào `tokens.css` và `DESIGN.md`.

## 1. Phạm vi và nguồn tham chiếu

- **Nhóm bài toán:** Ứng dụng admin, CRM, vận hành doanh nghiệp, tài chính nội bộ và công cụ cho lập trình viên (mục 2 trong `docs/references/danh-sách-25-sản-phẩm-tham-khảo-thiết-kế-ui-design-system.md`).
- **Mục tiêu thị giác:** Đẹp nhờ typography, căn chỉnh, mật độ dữ liệu và phân cấp — tái tạo hoàn toàn bằng code, không phụ thuộc ảnh chụp hay minh họa.
- **Nguồn chính:**
  - **Linear:** Mật độ gọn, sidebar và toolbar tinh giản, đường kẻ 1px chính xác, điều hướng bằng bàn phím và bảng lệnh.
  - **Attio:** Bảng dữ liệu CRM sắc nét, phân tách cột/dòng rõ ràng, badge/avatar kết hợp dữ liệu mà vẫn giữ không gian thoáng.
- **Nguồn bổ sung:**
  - **Mercury:** Cách trình bày số liệu tài chính điềm tĩnh, bảng giao dịch có `tabular-nums`, căn phải rõ ràng.
  - **Stripe Dashboard:** Thứ tự đọc và cấu trúc trang nhiều thông tin liên quan trên cùng một màn hình.
  - **Vercel Dashboard:** Tương phản cao, phân cấp tiêu đề chặt chẽ, chi tiết cấu hình gọn.
- **Tham chiếu số liệu công khai (chỉ tham khảo số đo, không chép mã):**
  - Tài liệu Vercel Geist (`https://vercel.com/geist`, tài liệu công khai): thang cỡ chữ giao diện 12/13/14/16/18/20/24px, điều khiển 28/32/40px.
  - Supabase Studio (`https://github.com/supabase/supabase`, giấy phép Apache-2.0): chiều cao dòng bảng gọn ~36px, vùng dữ liệu cuộn độc lập trong khung, thanh bên ~224–240px.

## 2. Phân tích theo khung 5 nhóm

### 2.1 Typography

- **Quan sát:** Linear và Attio dùng cỡ chữ giao diện 13–14px để hiển thị được nhiều cột và metadata mà không chật; tiêu đề trang giữ ở 18–22px `font-semibold` thay vì quá lớn; số liệu doanh thu, mã giao dịch ở Mercury và Stripe Dashboard luôn bật `tabular-nums` và căn phải để dễ đối chiếu theo cột.
- **Quyết định:**
  - Font mở **Inter Variable** (giấy phép SIL OFL 1.1, tự host qua `@fontsource-variable/inter`), nạp đủ subset `vietnamese` qua `unicode-range`; font đơn cách dùng stack hệ thống (`ui-monospace`).
  - Thang cỡ chữ chặt cho workspace: `xs` 12px (`0.75rem`), `sm` 13px (`0.8125rem`), `base` 14px (`0.875rem`), `lg` 16px (`1rem`), `xl` 18px (`1.125rem`), `2xl` 22px (`1.375rem`), `3xl` 28px (`1.75rem`).
  - Chốt quy tắc `DS-WS-04`: chữ giao diện `text-sm`, tiêu đề trang `text-xl`/`text-2xl` `font-semibold`, tối đa 3 cỡ chữ trong một vùng, số liệu dùng `tabular-nums`.

### 2.2 Bố cục & mật độ

- **Quan sát:** Các công cụ vận hành (Linear, Attio, Supabase Studio) mặc định mật độ gọn (điều khiển 28–32px, dòng bảng 36px, header 48px, sidebar ~232px) cho người dùng thao tác dữ liệu cả ngày. Tuy nhiên người dùng ít thao tác hoặc dùng màn hình cảm ứng cần khoảng thở lớn hơn (điều khiển 36px, dòng bảng 44px).
- **Quyết định:**
  - Hỗ trợ 2 mật độ qua thuộc tính `data-density`: `compact` làm mặc định trong `:root` và `comfortable` trong khối `[data-density="comfortable"]`.
  - Bảng giá trị density cho `workspace` (mọi điều khiển đều ≥ 24px để đạt WCAG 2.5.8):
    - `--ds-control-h-sm` / `-md` / `-lg`: `1.75rem` / `2rem` / `2.5rem` (compact) → `2rem` / `2.25rem` / `2.75rem` (comfortable).
    - `--ds-row-h`: `2.25rem` (36px, compact) → `2.75rem` (44px, comfortable).
    - `--ds-control-px`: `0.625rem` (10px, compact) → `0.75rem` (12px, comfortable).
    - `--ds-font-size-table`: `0.8125rem` (13px, compact) → `0.875rem` (14px, comfortable).
  - Bố cục: `--ds-header-h: 3rem`, `--ds-sidebar-w: 14.5rem`, `--ds-content-max-w: 75rem`.
  - Chốt quy tắc `DS-WS-01` (chuyển mật độ qua `data-density`), `DS-WS-05` (bảng dùng `h-row`, `text-table`, cuộn trong khung focus được).

### 2.3 Màu & bề mặt

- **Quan sát:** Linear, Attio và Vercel Dashboard đều phân tầng bằng sắc độ nền gần trung tính kết hợp viền 1px mảnh thay vì đổ bóng dày; chỉ giữ một màu nhấn cho hành động chính và trạng thái chọn. Ở dark mode, nền không đen tuyệt đối mà là xám tối có phân bậc rõ giữa nền chính, nền nổi và nền phụ.
- **Quyết định:**
  - Nền và chữ dùng thang trung tính mát chroma cực thấp (`hue 240`, `chroma 0.002–0.008` trong OKLCH) để giữ độ sạch, dễ đọc lâu.
  - Màu nhấn duy nhất chọn **xanh mòng két trầm (petrol teal, hue `198°` ở light, `196°` ở dark)**: `oklch(0.44 0.115 198)` ở light và `oklch(0.72 0.115 196)` ở dark — điềm tĩnh, đạt chuẩn tương phản ≥ 4.5:1 với chữ trên nút và ≥ 3:1 trên nền.
  - Bo góc gọn (`4px / 6px / 8px / 12px`), bóng nhẹ chỉ áp dụng cho lớp nổi (popover, menu, dialog, sheet, toast).
  - Chốt quy tắc `DS-WS-02` (tối đa một nút `primary` mỗi vùng), `DS-WS-03` (phân tầng bằng nền + viền 1px, không đổ bóng khối tĩnh), `DS-WS-06` (trạng thái bằng Badge có chữ).

### 2.4 Hình ảnh & minh họa

- **Quan sát:** Sản phẩm admin/CRM không dựa vào ảnh trang trí hay illustration phức tạp; yếu tố đồ họa chỉ gồm icon nét mảnh thống nhất (16px trong điều khiển) và avatar chữ viết tắt khi thiếu ảnh người dùng.
- **Quyết định:**
  - Dùng bộ icon `lucide-react` (giấy phép ISC), cỡ `size-4` (16px) trong điều khiển, luôn kèm `aria-hidden="true"`.
  - Avatar mặc định hỗ trợ chữ viết tắt tiếng Việt (`getInitials`) trên nền trung tính; trạng thái trống dùng icon nhẹ kèm tiêu đề, mô tả ngắn và một hành động chính.
  - Chốt quy tắc `DS-WS-08`.

### 2.5 Chuyển động & phản hồi

- **Quan sát:** Linear và Vercel Dashboard phản hồi gần như tức thời (100–160ms), tránh hiệu ứng phóng to/trượt cầu kỳ gây mỏi mắt khi thao tác lặp lại; mọi thao tác thường xuyên đều truy cập được bằng phím tắt hoặc bảng lệnh (Ctrl/⌘+K).
- **Quyết định:**
  - Token thời lượng: `--ds-duration-fast: 100ms`, `--ds-duration-normal: 160ms`, `--ds-ease-standard: cubic-bezier(0.2, 0, 0, 1)`.
  - Chuyển động giới hạn ở đổi màu sắc và độ mờ (`transition-colors`), không dùng thư viện animation vào/ra; tôn trọng `prefers-reduced-motion`.
  - Chốt quy tắc `DS-WS-07` (phím tắt và Command menu) và `DS-WS-09` (chuyển động tiết chế).

## 3. Điểm loại bỏ

- **Font độc quyền:** Loại bỏ font Geist (Vercel) và các biến thể tùy biến riêng của sản phẩm thương mại; thay bằng **Inter Variable** (OFL, tự host qua npm).
- **Màu nhấn nhận diện:** Loại bỏ hoàn toàn bảng màu thương hiệu của nguồn tham chiếu:
  - Linear & Stripe Dashboard: tím chàm / blurple (`hue ~265–275°`).
  - Attio & Mercury: xanh dương lam (`hue ~250–260°`).
  - Supabase Studio: xanh lục ngọc (`hue ~155°`).
  - Vercel Dashboard: đơn sắc đen tuyệt đối làm nút chính.
  - Thay bằng xanh mòng két trầm (`hue 198°` / `196°`), không trùng nhận diện của bất kỳ sản phẩm nào trên.
- **Logo, icon và thuật ngữ riêng:** Không dùng logo, icon vẽ riêng hay tên tính năng thương hiệu; mọi văn bản giao diện chuẩn hóa bằng tiếng Việt trung tính theo `core/RULES.md`.

## 4. Pattern

- **App shell (`app-shell`) — cảm hứng Linear:**
  - *Lấy:* thanh bên mảnh thu gọn được thành cột icon, header gọn chứa breadcrumb và nút mở bảng lệnh `Ctrl`/`⌘`+`K`, luồng điều hướng ưu tiên bàn phím.
  - *Bỏ:* khung khóa cứng chiều cao viewport (`overflow-hidden`) gây cắt trang; thay bằng cuộn tự nhiên theo document kết hợp thanh bên và header `sticky`, mobile mở bằng `Sheet`.
- **Record (`record`) — cảm hứng Attio:**
  - *Lấy:* bảng dữ liệu nhiều cột sắc nét, chọn hàng loạt kèm thanh hành động nổi bật, sửa nhanh tại chỗ trong ô và ngăn xem nhanh bên phải (`Sheet`) trước khi vào trang chi tiết.
  - *Bỏ:* chỉnh sửa đa loại trường phức tạp ngay trong ô và biểu tượng chỉ hiện khi hover; chỉ giữ sửa tại chỗ cho một cột có kiểm tra hợp lệ rõ ràng và luôn hiển thị gợi ý thao tác.
- **Task (`task`) — cảm hứng Linear:**
  - *Lấy:* chuyển nhanh giữa danh sách nhóm gọn và bảng kanban theo trạng thái, lọc đa điều kiện bằng chip, trang chi tiết hai cột tách mô tả/trao đổi khỏi bảng thuộc tính.
  - *Bỏ:* kéo thả là con đường duy nhất trên bảng kanban; thay bằng menu đổi trạng thái trực tiếp trên thẻ kèm `toast` "Hoàn tác" để thao tác trọn vẹn bằng bàn phím và cảm ứng.
- **Transaction (`transaction`) — cảm hứng Mercury, Stripe Dashboard, Shopify Admin:**
  - *Lấy:* dải chỉ số tổng quan theo kỳ kèm biến động phần trăm, biểu đồ xu hướng đơn sắc tiết chế kết hợp bảng đơn hàng gần đây và trang chi tiết có bảng sản phẩm, lịch sử trạng thái và ghi chú nội bộ.
  - *Bỏ:* biểu đồ đa chuỗi màu sắc sặc sỡ hoặc thông tin chỉ xem được khi hover; giữ một chuỗi doanh thu dùng trực tiếp token `--ds-*`, kèm tóm tắt bằng chữ và bảng số liệu mở được.
- **Inbox (`inbox`) — cảm hứng Intercom, Superhuman:**
  - *Lấy:* bố cục 3 cột (danh sách – hội thoại – ngữ cảnh khách hàng) cuộn độc lập trên màn rộng, khung soạn thảo mở rộng được tách rõ chế độ trả lời và ghi chú nội bộ, cùng bộ phím tắt một ký tự (`J`/`K`, `R`, `N`, `A`, `E`, `?`) tăng tốc xử lý hàng đợi.
  - *Bỏ:* lắng nghe phím tắt toàn cục trên `document` dễ xung đột với thành phần khác và bố cục 3 cột nén cứng trên màn hình nhỏ; giới hạn phím tắt trong vùng gốc của pattern (tôn trọng bộ gõ tiếng Việt), đồng thời chuyển sang điều hướng từng màn dưới `xl`.
- **Calendar (`calendar`) — cảm hứng Notion Calendar:**
  - *Lấy:* lưới tuần gọn làm mặc định (bắt đầu từ thứ Hai), chuyển nhanh giữa tuần/tháng/danh sách, chú giải bật tắt nhiều lịch phân màu từ token `--ds-category-1..6`, xem chi tiết trong `Sheet` và lớp hiển thị khung giờ trống trong giờ làm việc.
  - *Bỏ:* kéo thả sự kiện là cách duy nhất và chỉ dùng chấm màu để phân biệt lịch; mọi lịch đi kèm icon và nhãn chữ, mọi thao tác tạo/xem/xóa đều dùng được hoàn toàn bằng bàn phím.
- **Approval (`approval`) — cảm hứng Ramp:**
  - *Lấy:* hàng đợi chờ duyệt gọn có tổng số tiền cần xử lý, trang chi tiết đặt khối kiểm tra điều kiện chính sách rõ ràng cạnh thông tin đề nghị, bắt buộc giải trình khi từ chối hoặc duyệt vượt chính sách và nút chuyển nhanh sang đề nghị chờ tiếp theo.
  - *Bỏ:* duyệt nhanh một chạm ngay trên bảng dễ bỏ sót vi phạm chính sách và chuỗi duyệt nhiều tầng phức tạp; yêu cầu xem đầy đủ điều kiện "Đạt" / "Không đạt" ở trang chi tiết và ghi nhận mọi quyết định vào lịch sử.
