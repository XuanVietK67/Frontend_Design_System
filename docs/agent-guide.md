# Hướng dẫn đội agent sử dụng Design System

Tài liệu này mô tả cách từng bước trong quy trình đội agent dùng repo design system (DS). Repo DS là nguồn sự thật duy nhất; mỗi product repo nhận bản sao tại `src/design-system/` thông qua `scripts/install-ds.mjs`.

## Plan

- Chỉ đọc `catalog.md`, và khi cần lọc mã quy tắc thì chạy `grep -n '^- \*\*DS-' <file>` trên `core/RULES.md` và `systems/<id>/DESIGN.md` (không đọc cả file hay mở toàn bộ repo DS để tiết kiệm ngữ cảnh).
- Trả lời lần lượt 3 câu hỏi chọn trong `catalog.md`: đối tượng người dùng, vai trò ảnh/illustration, và đơn vị làm việc chính.
- Nếu không có system phù hợp (ví dụ khách hàng cuối hoặc product lấy ảnh làm chủ đạo), dừng lại và hỏi người dùng thay vì tự chế token hay ép dùng `workspace`.
- Ghi vào plan: mã system (`workspace`), danh sách pattern sẽ cài (hoặc không pattern), và danh sách mã quy tắc DS (`DS-CORE-xx`, `DS-WS-xx`) mà issue chạm.

## Set up

1. Cập nhật repo DS: `git -C <repo-ds> pull`.
2. Cài system vào product repo:
   ```bash
   node <repo-ds>/scripts/install-ds.mjs <system> <thư-mục-product> [--patterns a,b] [--locale en|vi]
   ```
   - `--patterns a,b` (hoặc `--patterns=a,b`) nhận danh sách mã pattern cách nhau bởi dấu phẩy; `--patterns ""` để không cài pattern nào; bỏ `--patterns` ở lần đầu = không cài pattern.
   - `--locale en|vi` (hoặc `--locale=en|vi`, mặc định `vi`) sinh `core/i18n/locale.ts` cho nhãn mặc định của component và định dạng `Intl`; product có nội dung tiếng Anh chọn `--locale en`.
   - Mã thoát CLI: `0` thành công, `1` xung đột file, `2` lỗi tham số (system/pattern/locale không hợp lệ, `_template`, hoặc cài khác system đã có).
   - Script không tự chạy `npm` và không sửa `package.json` của product.
3. Cài các gói mà bản cài cần theo `dependencies` và `devDependencies` trong `src/design-system/design-system.json`: chạy đúng 2 lệnh `npm install "<gói>@<range>" ...` và `npm install -D "<gói>@<range>"` mà script in ra (giữ đúng range phiên bản từ manifest để tránh nâng major ngoài ý muốn; `recharts` chỉ xuất hiện khi cài `transaction`, `devDependencies` gồm `culori` cho `check-ds.mjs`).
4. Áp dụng đúng các dòng tích hợp theo framework do `install-ds.mjs` in ra:
   - **Vite:** trong `src/index.css` sau `@import "tailwindcss";` thêm `@import "./design-system/styles.css";`; trong `src/main.tsx` thêm `import './design-system/systems/<id>/fonts';`
   - **Next:** trong `src/app/globals.css` sau `@import "tailwindcss";` thêm `@import "../design-system/styles.css";`; trong `src/app/layout.tsx` thêm `import '../design-system/systems/<id>/fonts';`
   - Trong `package.json` `scripts` thêm: `"check-ds": "node src/design-system/scripts/check-ds.mjs"`
5. Khai báo `<html lang={locale}>` (nhập `locale` từ `src/design-system/core/i18n/locale.ts`, DS-CORE-51) và xóa CSS mặc định của scaffold (`create-vite`, `create-next-app` thường chứa màu hex, `rgba` làm `check-ds` báo lỗi `DS-CORE-01`).
6. Khi viết brief cho các bước sau: chỉ trích **nguyên câu** các quy tắc theo mã (`DS-CORE-xx`, `DS-WS-xx`) mà issue chạm, kèm đường dẫn `src/design-system/systems/<id>/DESIGN.md` — không dán cả file `RULES.md` hay `DESIGN.md`.

## Tests

- Viết kiểm thử e2e kèm `axe-core` ở cả chế độ light và dark, đạt 0 vi phạm (`DS-CORE-30`).
- Kiểm tra giao diện tại hai chiều rộng `390px` và `1440px`, không có cuộn ngang ở mức trang (`DS-CORE-40`, `DS-CORE-41`).
- Chụp ảnh màn hình light và dark cho các trạng thái chính để đối chiếu khi review.

## Implement

- Dùng lại component trong `src/design-system/core/ui/` và pattern đã cài trước khi viết component mới (`DS-CORE-05`).
- Không sửa bất kỳ file nào trong `src/design-system/` (`DS-CORE-06`); nếu cần thay đổi, sửa ở repo DS rồi chạy lại `install-ds.mjs`.
- Các component/pattern tương tác đã có `'use client'` ở dòng đầu file để dùng được trong Next.js App Router; riêng `toast()` chỉ gọi ở phía client.
- Chạy `npm run check-ds`: khi có `src/design-system/design-system.json`, `scripts/check-ds.mjs` tự chạy chế độ bản cài (quét `src/` cho `DS-CORE-01`/`DS-CORE-02` và kiểm token/tương phản `DS-CORE-03`/`DS-CORE-04` trong `src/design-system/`). Nếu có mã nguồn ngoài `src/`, truyền tường minh `--scan src --scan <thư-mục>` (cờ `--scan` lặp được và thay thư mục quét mặc định). Mã thoát: `0` đạt, `1` có vi phạm, `2` lỗi cờ CLI.

## Review

- Mọi nhận xét liên quan tới token, component, a11y, responsive hoặc nội dung đều phải trích đúng mã quy tắc (`DS-CORE-xx`, `DS-WS-xx`).
- Dán dòng tổng kết của `npm run check-ds` (dạng `check-ds: OK (<N> file, <M> system)`) vào báo cáo review.
- Xác nhận PR không chỉnh sửa thủ công file trong `src/design-system/` (`DS-CORE-06`).

## Cập nhật design system

- Kéo bản mới ở repo DS (`git -C <repo-ds> pull`), sau đó chạy lại:
  ```bash
  node <repo-ds>/scripts/install-ds.mjs <system> <thư-mục-product>
  ```
- Khi chạy lại mà bỏ `--patterns` hoặc `--locale`, script giữ nguyên `patterns` và `locale` trong `src/design-system/design-system.json` (manifest v0.1.0 chưa có `locale` được hiểu là `vi`). Truyền `--patterns ...` để thêm/bớt pattern, `--patterns ""` để gỡ hết pattern, hoặc `--locale en|vi` để đổi locale.
- Manifest `src/design-system/design-system.json` lưu 8 trường theo thứ tự khóa: `commit`, `dependencies`, `devDependencies`, `files`, `locale`, `patterns`, `system`, `version`. Kiểm tra xem `dependencies`/`devDependencies` có thay đổi để chạy lại `npm install`.
- Script kiểm tra toàn bộ rồi mới ghi (tất cả hoặc không). Nếu có file bị sửa tay (`modified`) hoặc trùng đường dẫn chưa có trong manifest (`untracked`), script thoát với mã `1`, in từng `<đường-dẫn> — <lý-do>`, không ghi/xóa file nào và không đổi manifest. Cách xử lý: hoàn tác sửa đổi hoặc xóa file xung đột để nhận bản chuẩn từ DS (`DS-CORE-06`), rồi chạy lại lệnh cài.

## Đồng bộ artifact

- Sau khi `main` có bản mới, **người dùng** chạy `/design-sync` trong Claude Code ngay tại repo DS để cập nhật lên claude.ai.
- Mỗi system tương ứng một Design System artifact riêng, đặt tên trùng mã system (ví dụ `workspace`).
- Giữ artifact ở chế độ chỉ đọc trên claude.ai vì code trong repo DS là nguồn sự thật duy nhất. Agent không tự chạy đồng bộ.

## Đề xuất sửa CLAUDE.md của đội

Đoạn dưới đây dùng để dán vào `CLAUDE.md` của đội (chỉnh ngoài repo DS này):

```markdown
## Quy ước dùng Design System

- **Plan:** Đọc `<repo-ds>/catalog.md`, trả lời 3 câu hỏi chọn để chốt 1 system và danh sách pattern; nếu chưa có system phù hợp thì dừng và hỏi user. Ghi system, pattern và các mã `DS-CORE-xx`/`DS-WS-xx` liên quan vào plan.
- **Set up:** Chạy `git -C <repo-ds> pull` và `node <repo-ds>/scripts/install-ds.mjs <system> . [--patterns ...] [--locale en|vi]` (product nội dung tiếng Anh chọn `--locale en`), cài `dependencies`/`devDependencies` theo `src/design-system/design-system.json`, làm 3 bước tích hợp script in ra, đặt `<html lang={locale}>` từ `src/design-system/core/i18n/locale.ts` và xóa CSS màu mặc định của scaffold. Thêm `npm run check-ds` vào danh sách checks bắt buộc. Trong brief, chỉ trích nguyên câu các mã DS mà issue chạm kèm đường dẫn `src/design-system/systems/<id>/DESIGN.md`.
- **Implement:** Ưu tiên dùng `src/design-system/core/ui/` và pattern đã cài (`DS-CORE-05`), không sửa file trong `src/design-system/` (`DS-CORE-06`), chạy `npm run check-ds` trước khi xong.
- **Review:** Trích đúng mã `DS-CORE-xx`/`DS-WS-xx` cho mọi finding giao diện và dán dòng tổng của `npm run check-ds` vào báo cáo.
```
