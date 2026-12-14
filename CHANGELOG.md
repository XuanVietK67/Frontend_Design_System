# Nhật ký thay đổi (Changelog)

Mọi thay đổi đáng chú ý của repo design system được ghi nhận tại đây theo định dạng [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/) và đánh phiên bản theo [Semantic Versioning](https://semver.org/).

## [0.5.0] - 2026-12-14

### Bổ sung

- **System `friendly` (#5):** hệ thống thiết kế cho ứng dụng người dùng cuối (đặt chỗ, dịch vụ, lập kế hoạch cá nhân, nội dung nhẹ) với một mật độ mobile-first (vùng chạm ≥ 44px, chữ cơ sở 16px), bảng màu trung tính ấm cùng màu nhấn tím mận và 6 tông pastel ấm, font `@fontsource-variable/plus-jakarta-sans`, đặc tả `systems/friendly/DESIGN.md` (`DS-FR-01..12`), `analysis.md` (có mục `Art direction`) và `patterns/README.md`.
- **8 component dùng chung mới trong `core/ui` và mở rộng `Sheet`:** `image-card` (kèm `ImagePlaceholder`, `ImageCardSkeleton`), `carousel`, `date-picker` (kèm `Calendar`, `DateRangePicker`), `quantity-picker`, `rating` (kèm `RatingInput`), `chip` (`ChipGroup`, `Chip`), `steps`, `progress` và biến thể bottom sheet (`SheetContent side="bottom"`).
- **Hạ tầng và i18n:** bổ sung `@utility scrollbar-none` trong `core/tokens/theme.css`, bộ khóa `vi`/`en` cho các component mới trong `core/i18n/`, cập nhật `catalog.md`, `README.md` và `core/ui/README.md`.

## [0.4.0] - 2026-12-14

### Bổ sung

- **Ba pattern mới cho `workspace` (#4):**
  - `inbox` (`patterns/inbox`): hộp thư hội thoại 3 cột (danh sách, nội dung hội thoại, ngữ cảnh khách hàng), khung soạn thảo mở rộng được có chế độ ghi chú nội bộ, phân công, đóng/mở lại kèm hoàn tác, phím tắt một ký tự và điều hướng từng màn dưới `xl`.
  - `calendar` (`patterns/calendar`): lịch xem tuần, tháng, danh sách bắt đầu từ thứ Hai, bật/tắt nhiều lịch phân màu kèm icon và nhãn chữ, xem giờ trống trong giờ làm việc, xem chi tiết trong `Sheet`, tạo và xóa sự kiện.
  - `approval` (`patterns/approval-queue`, `patterns/approval-detail`): hàng đợi và trang chi tiết phê duyệt đề nghị chi kèm kiểm tra điều kiện chính sách ("Đạt" / "Không đạt"), lý do bắt buộc khi từ chối hoặc duyệt vượt chính sách và lịch sử quyết định.
- **Token màu phân loại:** bổ sung 12 token `--ds-category-1..6` và `--ds-category-1..6-surface` cùng các cặp tương phản trong `core/tokens/contract.md`, ánh xạ `core/tokens/theme.css` và giá trị light/dark cho `systems/workspace/tokens.css`, `systems/_template/tokens.css`.
- **Tiện ích và quy tắc:** bổ sung `formatTime` trong `core/lib/format.ts`, mở rộng `demoHref`/`demoParam` và mục điều hướng trong `DemoShell`, cập nhật `DS-WS-11`, bổ sung `DS-WS-18..21` cùng tài liệu liên quan.

## [0.3.0] - 2026-12-14

### Thay đổi

- AppShell: prop user tùy chọn (#15)

## [0.2.0] - 2026-12-14

### Bổ sung

- **Hỗ trợ locale `en` (#13):**
  - Thêm từ điển chuỗi giao diện `core/i18n/vi.ts`, `core/i18n/en.ts` và module hằng số `core/i18n/locale.ts` (không dùng React context, render được trong Server Component).
  - Thêm cờ `--locale en|vi` (mặc định `vi`) và trường `locale` trong `design-system.json` cho `scripts/install-ds.mjs`; giữ nguyên locale khi chạy lại không truyền `--locale`, tương thích ngược manifest `0.1.0`.
  - Chuyển nhãn mặc định của `Pagination`, `Combobox`, `Command`, `Dialog`, `Sheet`, `Toaster` và `AppShell` sang `core/i18n/locale.ts` (các prop nhãn hiện có vẫn ghi đè được).
  - Cập nhật `formatNumber`, `formatPercent`, `formatDate`, `formatDateTime` trong `core/lib/format.ts` theo `intlLocale` (`vi-VN` hoặc `en-US`); `formatVnd` giữ nguyên `vi-VN`.
  - Cập nhật `DS-CORE-50`, `DS-CORE-51`, `DS-CORE-53` trong `core/RULES.md`, cùng `catalog.md`, `docs/agent-guide.md`, `README.md` và tài liệu component liên quan.

## [0.1.0] - 2026-12-14

### Bổ sung

- **Nền tảng repo (#1):** bộ quy tắc chung `core/RULES.md` (`DS-CORE-01..62`), hợp đồng semantic token `core/tokens/contract.md` và ánh xạ Tailwind CSS v4 `core/tokens/theme.css`, công cụ kiểm tra `scripts/check-ds.mjs` và `scripts/contract.mjs`, ứng dụng `playground/`, kiểm thử Playwright + `axe-core` và workflow CI.
- **System `workspace` và component dùng chung (#2):** bộ token light/dark cùng hai mật độ (`compact`, `comfortable`) trong `systems/workspace/tokens.css`, đặc tả `systems/workspace/DESIGN.md` (`DS-WS-01..17`) và 23 component nền tảng trong `core/ui/`.
- **Pattern cho `workspace` (#3):** 4 pattern theo đơn vị làm việc (`app-shell`, `record`, `task`, `transaction`) kèm 7 trang demo trên playground và tài liệu từng pattern.
- **Phân phối cho đội agent (#7):**
  - Bộ cài đặt và cập nhật `scripts/install-ds.mjs` sao chép bản cài vào `src/design-system/`, viết lại alias sang đường dẫn tương đối, sinh `styles.css` và manifest `design-system.json`, kiểm xung đột không ghi đè.
  - Mở rộng `scripts/check-ds.mjs` với `--scan <thư-mục>` và chế độ bản cài tự nhận `design-system.json`.
  - Hỗ trợ React Server Components / Next.js App Router (`'use client'`, tách `core/tokens/base.css`, `systems/*/fonts.ts`, `systems/workspace/patterns/status.ts`, đổi tên `demo-data.ts`).
  - Quy tắc `DS-CORE-06`, cập nhật `catalog.md` với 3 câu hỏi chọn, tài liệu `docs/agent-guide.md`, kiểm thử smoke cài đặt trên Vite và Next.js (`npm run test:install`), và workflow tạo tag `.github/workflows/release.yml`.
