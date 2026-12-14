# Hệ thống thiết kế (Design System)

Kho lưu trữ tập trung các design system dùng cho đội agent xây dựng giao diện web. Repo là nguồn sự thật duy nhất: agent lập kế hoạch chọn system và pattern từ `catalog.md`, agent frontend triển khai theo hợp đồng token và quy tắc `DS-CORE`, công cụ tự động và agent review kiểm tra tuân thủ.

## Kiến trúc thư mục

```text
catalog.md                # Bảng chọn system và pattern cho từng bài toán sản phẩm
CHANGELOG.md              # Nhật ký thay đổi theo chuẩn Keep a Changelog
core/
  RULES.md                # Quy tắc giao diện dùng chung (mã DS-CORE-xx)
  i18n/                   # Từ điển chuỗi UI (vi, en) và module locale.ts do installer sinh
  lib/                    # Hàm tiện ích dùng chung (cn, chuẩn hóa tiếng Việt, phân trang, định dạng)
  tokens/
    contract.md           # Hợp đồng semantic token bắt buộc cho mọi system
    theme.css             # Ánh xạ token --ds-* sang theme của Tailwind CSS v4
    base.css              # Quy tắc nền tảng (@layer base, focus ring, reduced motion)
  ui/                     # Component dùng chung giữa mọi system (mỗi component một thư mục)
systems/
  _template/              # Mẫu trung tính để sao chép khi tạo system mới
  <id>/
    analysis.md           # Ghi chép khảo sát tham chiếu (nơi duy nhất nhắc sản phẩm gốc)
    DESIGN.md             # Đặc tả thị giác và quy tắc riêng (DS-<MÃ>-xx)
    tokens.css            # Định nghĩa toàn bộ token contract cho light (:root) và dark (.dark)
    fonts.ts              # Điểm nạp font tự host của system
    patterns/             # Pattern giao diện đặc thù và file *.demo.tsx
playground/               # Ứng dụng Vite + React xem trước token, component và pattern
scripts/
  contract.mjs            # Bộ đọc bảng token và cặp tương phản từ contract.md
  check-ds.mjs            # Công cụ kiểm tra DS-CORE-01..04 (hỗ trợ --scan và chế độ bản cài)
  install-ds.mjs          # Bộ cài và cập nhật design system vào product repo
e2e/                      # Kiểm thử Playwright + axe-core và chụp ảnh tự động
docs/
  agent-guide.md          # Hướng dẫn đội agent dùng DS theo từng bước quy trình
  references/             # Tài liệu tham khảo đầu vào
```

## Ngăn xếp công nghệ

- Vite + React + TypeScript + Tailwind CSS v4 (nạp qua `@tailwindcss/vite`)
- Thành phần nền tảng: Radix UI (`radix-ui`), công thức shadcn/ui (`class-variance-authority`, `clsx`, `tailwind-merge`), `lucide-react`, `sonner`, `cmdk`, `react-day-picker`, font `@fontsource-variable/inter` và `@fontsource-variable/plus-jakarta-sans`
- Hệ thống thiết kế hiện có: `workspace` (quản trị, vận hành nội bộ; 2 mật độ, 7 pattern) và `friendly` (ứng dụng người dùng cuối; một mật độ mobile-first, vùng chạm ≥ 44px, chữ cơ sở 16px)
- Kiểm tra chất lượng: ESLint (kèm `eslint-plugin-jsx-a11y`), TypeScript, `check-ds` (`culori`), Vitest, Playwright + `@axe-core/playwright`

## Các lệnh chính

```bash
npm install               # Cài đặt gói (.npmrc giữ legacy-peer-deps=false)
npm run dev               # Chạy playground ở chế độ phát triển
npm run build             # Build playground ra thư mục dist/
npm run preview           # Chạy bản build xem trước
npm run lint              # Kiểm tra mã nguồn và quy tắc a11y tĩnh
npm run typecheck         # Kiểm tra kiểu TypeScript
npm run check-ds          # Kiểm tra token contract, tương phản, mã màu và arbitrary value
npm test                  # Chạy unit test (Vitest)
npm run test:install      # Kiểm thử cài đặt vào ứng dụng Vite và Next.js mẫu
npm run test:e2e          # Chạy kiểm thử e2e + axe-core trên desktop và mobile
```

## Cài vào product

Chọn system và pattern trong `catalog.md`, sau đó chạy lệnh cài từ repo này:

```bash
node scripts/install-ds.mjs <system> <thư-mục-product> [--patterns a,b] [--locale en|vi]
```

Mặc định `--locale vi`; product có nội dung tiếng Anh chọn `--locale en`. Script sao chép tokens, `core/ui`, `core/i18n`, pattern đã chọn, tài liệu quy tắc và `check-ds.mjs` vào `<product>/src/design-system/`, ghi manifest `design-system.json` rồi in lệnh `npm install` cùng 3 bước tích hợp. Xem chi tiết quy trình cài đặt, cập nhật, xử lý xung đột và tích hợp vào quy trình agent tại `docs/agent-guide.md`.

## Phát hành

1. Trong PR phát hành, tăng `"version"` trong `package.json` theo SemVer và bổ sung mục `## [<version>] - YYYY-MM-DD` tương ứng trong `CHANGELOG.md`.
2. Khi PR được gộp vào `main`, workflow `.github/workflows/release.yml` tự đọc `version` và tạo/đẩy tag `v<version>` nếu tag chưa tồn tại trên `origin`.

## Cách thêm một system mới

1. Sao chép thư mục mẫu `systems/_template/` thành `systems/<id>/` (chọn `<id>` ngắn gọn, chữ thường, không chứa tên thương hiệu).
2. Điền `systems/<id>/analysis.md` để ghi lại phạm vi khảo sát, bố cục, ngôn ngữ thị giác rút ra và các yếu tố thương hiệu đã loại bỏ.
3. Điền `systems/<id>/DESIGN.md` bằng ngôn ngữ trung tính, kèm các quy tắc riêng theo mã `DS-<MÃ>-xx`.
4. Chỉnh sửa `systems/<id>/tokens.css`: định nghĩa đủ mọi token trong `core/tokens/contract.md` ở `:root` và mọi token theo theme ở `.dark`, đảm bảo toàn bộ cặp tương phản đạt chuẩn WCAG AA. Nếu system hỗ trợ hai mật độ, thêm khối `[data-density="comfortable"]` ngay sau `:root` để ghi đè đủ 6 token nhóm `density` (tùy chọn).
5. Nếu có pattern riêng, đặt trong `systems/<id>/patterns/` kèm file `*.demo.tsx` (export `title` và component mặc định) để Playground tự nạp.
6. Cập nhật `catalog.md` để bổ sung dòng cho system và các pattern mới.
7. Chạy đầy đủ kiểm tra (`npm run lint`, `npm run typecheck`, `npm run check-ds`, `npm test`, `npm run build`, `npm run test:e2e`) trước khi mở PR.
