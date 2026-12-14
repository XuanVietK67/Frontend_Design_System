# Phân tích tham chiếu — `friendly`

> File này là nơi duy nhất trong `systems/friendly/` nhắc tên sản phẩm tham chiếu để lưu cơ sở thiết kế trước khi trừu tượng hóa vào `tokens.css` và `DESIGN.md`.

## 1. Phạm vi và nguồn tham chiếu

- **Nhóm bài toán:** Ứng dụng người dùng cuối — đặt chỗ, dịch vụ tiêu dùng, lập kế hoạch cá nhân và nội dung nhẹ. Giao diện sạch, thân thiện, nhiều khoảng trắng và ưu tiên thao tác một tay trên di động (mobile-first).
- **Nguồn chính:**
  - **Airbnb:** Thẻ ảnh có tỷ lệ ổn định, khoảng trắng rộng quanh khối nội dung, bộ lọc nhanh bằng chip cuộn ngang, thanh chọn ngày/khách rõ ràng, nút yêu thích và đánh giá hiển thị số kèm số lượt.
- **Nguồn bổ sung:**
  - **Headspace:** Sắc nền ấm dịu, bo góc mềm, đổ bóng nhẹ lan rộng và giọng microcopy gần gũi, khích lệ nhưng ngắn gọn.
  - **Things 3:** Tối giản thị giác, mỗi màn tập trung một hành động chính, chi tiết và tùy chọn nâng cao chỉ mở ra khi người dùng cần.

## 2. Phân tích theo khung 5 nhóm

### 2.1 Typography

- **Quan sát:** Các sản phẩm tiêu dùng như Airbnb và Headspace dùng chữ cơ sở 16px để dễ đọc khi cầm điện thoại ở khoảng cách tự nhiên và tránh trình duyệt di động tự phóng to khi focus vào trường nhập (`< 16px` trên iOS). Tiêu đề thoáng, độ cao dòng thân văn ~1.5 và tiêu đề ~1.2 để tạo nhịp thở.
- **Quyết định:**
  - Chọn font mở **Plus Jakarta Sans Variable** (SIL OFL, tự host qua `@fontsource-variable/plus-jakarta-sans`), có sẵn subset `vietnamese` với nét bo tròn nhẹ, thân thiện hơn font hình học sắc cạnh; font đơn cách dùng stack hệ thống (`ui-monospace`).
  - Thang cỡ chữ: `xs` `0.875rem` (14px), `sm` `1rem` (16px), `base` `1rem` (16px), `lg` `1.125rem` (18px), `xl` `1.375rem` (22px), `2xl` `1.75rem` (28px), `3xl` `2.25rem` (36px). Đặt `sm` = `1rem` giúp `Input` và `Button` vốn dùng `text-sm` đạt ngay ≥ 16px mà không sửa component core.
  - Độ cao dòng: `1.5rem` cho `sm`/`base` (1.5×), `1.75rem`–`2.75rem` cho tiêu đề (~1.2–1.27×).
  - Chốt quy tắc `DS-FR-01` và `DS-FR-05`.

### 2.2 Bố cục & mật độ

- **Quan sát:** Trên ứng dụng người dùng cuối (Airbnb, Things 3), thao tác chạm bằng ngón tay đòi hỏi nút bấm tối thiểu 44×44px, đệm rộng và ít phân mảnh; không cần chế độ chuyển mật độ gọn/thoáng như công cụ vận hành. Trên màn nhỏ, bộ lọc và lựa chọn chi tiết mở từ đáy màn hình (bottom sheet) để vừa tầm ngón cái.
- **Quyết định:**
  - Chỉ dùng **một mật độ** duy nhất định nghĩa trong `:root` (không tạo khối `[data-density="comfortable"]`).
  - Token density: `--ds-control-h-sm: 2.75rem` (44px), `--ds-control-h-md: 3rem` (48px), `--ds-control-h-lg: 3.5rem` (56px), `--ds-row-h: 3.5rem`, `--ds-control-px: 1rem`, `--ds-font-size-table: 0.9375rem`.
  - Bố cục: `--ds-content-max-w: 80rem`, `--ds-header-h: 4.5rem`, `--ds-sidebar-w: 16rem`.
  - Chốt quy tắc `DS-FR-01`, `DS-FR-06`, `DS-FR-07`, `DS-FR-08`.

### 2.3 Màu & bề mặt

- **Quan sát:** Headspace và Airbnb tránh nền trắng lạnh hay đen thuần, thiên về bề mặt trắng ấm kèm chữ gần đen ấm để giảm độ chói. Thẻ nổi nhẹ bằng bo góc mềm và bóng lan rộng có độ mờ thấp, thay vì chỉ dựa vào đường kẻ cứng.
- **Quyết định:**
  - Nền trung tính ấm (`hue 76°–80°`, chroma `0.002–0.012` ở light; than ấm `hue 68°` ở dark), chữ gần đen ấm (`oklch(0.19 0.012 65)` ở light, `oklch(0.955 0.006 80)` ở dark).
  - Màu nhấn duy nhất chọn **tím mận ấm (hue `312°`)**: `oklch(0.44 0.15 312)` ở light và `oklch(0.76 0.135 312)` ở dark — nổi bật, thân thiện, đạt chuẩn tương phản ≥ 4.5:1 với chữ trên nút và ≥ 3:1 trên bề mặt.
  - 6 cặp `category-1..6` dùng nền pastel ấm (đất nung, mật ong, xô thơm, biển dịu, oải hương, cánh hồng) để làm nền cho ảnh thay thế (`ImagePlaceholder`) và nhãn phân loại.
  - Bo góc mềm hơn `workspace`: `sm 0.5rem`, `md 0.75rem`, `lg 1rem`, `xl 1.5rem`; đổ bóng mềm lan rộng, cho phép thẻ dùng `shadow-sm`.

### 2.4 Hình ảnh & minh họa

- **Quan sát:** Airbnb đặt ảnh chụp làm trung tâm của thẻ và trang chi tiết, với tỷ lệ đồng nhất để lưới luôn thẳng hàng; mọi nhãn nổi trên ảnh (như nhãn đề xuất) đặt trong viên thuốc nền đặc và nút yêu thích đứng riêng ở góc trên để không hòa vào ảnh nền phức tạp.
- **Quyết định:**
  - Kết hợp bộ icon `lucide-react` nét mảnh với thành phần `ImageCard`, `ImagePlaceholder` và `Carousel`.
  - Chi tiết hóa thành mục `## Art direction` riêng bên dưới và các quy tắc `DS-FR-02`, `DS-FR-03`, `DS-FR-04`.

### 2.5 Chuyển động & phản hồi

- **Quan sát:** Các ứng dụng tiêu dùng có nhịp chuyển động dịu hơn một chút so với công cụ làm việc (140–220ms), nhưng vẫn tránh carousel tự trượt hay vòng lặp vô hạn làm người dùng mất kiểm soát; tiến độ và luồng nhiều bước luôn cho biết rõ vị trí hiện tại.
- **Quyết định:**
  - Token chuyển động: `--ds-duration-fast: 140ms`, `--ds-duration-normal: 220ms`, `--ds-ease-standard: cubic-bezier(0.2, 0, 0, 1)`.
  - Tôn trọng `prefers-reduced-motion` ở mọi chuyển động, kể cả cuộn carousel (`behavior: 'auto'`).
  - Chốt quy tắc `DS-FR-09`, `DS-FR-10`, `DS-FR-11`, `DS-FR-12`.

## Art direction

- **Tỷ lệ khung ảnh theo vai trò:**
  - Thẻ danh sách (`ImageCard`): `4:3` (`landscape`) hoặc `1:1` (`square`) để đồng nhất hàng lưới trên mobile và desktop.
  - Bộ sưu tập chi tiết (`Carousel` gallery): `3:2` (`wide`) để hiển thị không gian rộng mà không chiếm hết chiều cao màn hình.
  - Ảnh chân dung / nhân vật: `3:4` (`portrait`).
- **Cắt khung (crop):** Luôn dùng `object-cover object-center` lấp đầy khung, không bóp méo tỷ lệ và không để viền đen thừa.
- **Bo góc ảnh:** Theo khối chứa — `rounded-lg` cho khung ảnh trong thẻ, `rounded-xl` cho ảnh gallery hoặc khối nổi bật.
- **Chữ và nút trên ảnh:** Không đặt chữ trực tiếp lên ảnh nền. Nhãn nổi đặt trong pill nền đặc `surface-raised` (đảm bảo tương phản ≥ 4.5:1 bất kể ảnh sáng/tối); nút hành động (như yêu thích) dùng `IconButton` nền bán rõ/đặc có tên truy cập và `aria-pressed`.
- **Ảnh thay thế (placeholder):** Khi chưa có ảnh thật, dùng `ImagePlaceholder` với cùng tỷ lệ `ratio` của ảnh thật, nền `category-1..6-surface` kết hợp biểu tượng `category-1..6` ở giữa; ảnh nội dung có `alt` mô tả, ảnh trang trí để `alt=""` hoặc ẩn khỏi trình đọc màn hình.

## 3. Điểm loại bỏ

- **Font độc quyền:** Loại bỏ Airbnb Cereal, Apercu và các font thương mại; thay bằng **Plus Jakarta Sans Variable** (SIL OFL, tự host).
- **Bảng màu nhận diện thương hiệu:** So sánh hue trong không gian OKLCH để giữ khoảng cách ≥ 30° với mọi sản phẩm tham chiếu và system hiện có:
  - Airbnb (đỏ san hô / hồng): `hue ~15°` → cách `312°` là `63°`.
  - Headspace (cam sáng): `hue ~50°` → cách `312°` là `98°`.
  - Things 3 (xanh dương): `hue ~255°` → cách `312°` là `57°`.
  - System `workspace` (xanh mòng két): `hue ~198°` → cách `312°` là `114°`.
  - Token `status-success` (xanh lá): `hue ~152°` → cách `312°` là `160°`.
  - Màu nhấn `friendly` chọn **tím mận ấm (`hue 312°`)**, tách biệt rõ nhận diện.
- **Logo, minh họa nhân vật và giọng văn thương hiệu:** Không dùng linh vật, tranh vẽ riêng hay khẩu hiệu thương hiệu; giữ microcopy tiếng Việt trung tính, thân thiện, xưng "bạn" theo `DS-FR-05`.
