# Nhật ký thay đổi (Changelog)

Mọi thay đổi đáng chú ý của repo design system được ghi nhận tại đây theo định dạng [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/) và đánh phiên bản theo [Semantic Versioning](https://semver.org/).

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
