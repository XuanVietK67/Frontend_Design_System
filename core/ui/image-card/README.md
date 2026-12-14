# ImageCard

## Khi nào dùng

- Trình bày thẻ nội dung lấy ảnh làm trọng tâm (chỗ ở, dịch vụ, bộ sưu tập) kèm tiêu đề, giá, đánh giá và nút yêu thích (`DS-FR-02`, `DS-FR-03`).
- Dùng `ImagePlaceholder` khi chưa có ảnh thật và `ImageCardSkeleton` cho trạng thái đang tải (`DS-CORE-11`, `DS-FR-04`).

## Props

- `ImageCard`: `href`, `title`, `image?: { src, alt }`, `tone?: 1..6`, `ratio?: 'landscape' | 'square' | 'portrait' | 'wide'` (mặc định `'landscape'`), `meta?`, `price?`, `rating?: { value, count? }`, `badge?`, `favorite?: { pressed, onPressedChange }`.
- `ImagePlaceholder`: `tone?: 1..6`, `ratio?`, `alt?`.
- `ImageCardSkeleton`: `ratio?`.

## A11y

- Dựng bằng `<article>` với liên kết `<a>` trên tiêu đề phủ toàn bộ thẻ qua `after:absolute after:inset-0` để bấm và điều hướng bằng bàn phím thuận tiện.
- Nút yêu thích đặt độc lập trên lớp liên kết (`z-20`) kèm `aria-pressed` và nhãn `messages.imageCard.favorite(title)`.
- Nhãn `badge` dùng nền đặc `surface-raised`, không đặt chữ trực tiếp lên ảnh (`DS-FR-03`); tiêu đề dài tự xuống dòng (`DS-CORE-52`).

## Không nên

- Lồng thẻ `<button>` vào bên trong thẻ `<a>`.
- Cắt cụt tiêu đề bằng dấu ba chấm khi nội dung dài có thể xuống dòng tự nhiên.
