# Carousel

## Khi nào dùng

- Trình bày bộ ảnh chi tiết chỗ ở (mỗi mục rộng 100%) hoặc hàng thẻ gợi ý cuộn ngang bằng CSS scroll-snap (`DS-FR-11`).
- Khi người dùng cần duyệt từng mục theo thứ tự bằng thao tác vuốt, nút Trước / Sau hoặc bàn phím.

## Props

- `Carousel`: `label: string` (nhãn `aria-label` của vùng trình chiếu), `trackClassName?: string`, `children`, cùng các thuộc tính `<section>`.
- `CarouselItem`: `children`, `className?` (mặc định `basis-full`; có thể truyền `basis-4/5 lg:basis-1/3` cho hàng thẻ).
- `getCarouselState({ scrollLeft, clientWidth, scrollWidth, itemWidth, count })` trong `carousel-utils.ts` trả về `{ index, canPrev, canNext }`.

## A11y

- Vùng ngoài dùng `<section aria-roledescription aria-label>`; mỗi mục có `role="group"`, `aria-roledescription` và `aria-label` dạng `i / n`.
- Khung cuộn có `tabIndex={0}` và viền focus rõ; hỗ trợ `ArrowLeft`, `ArrowRight`, `Home`, `End` (`DS-CORE-32`).
- Nút Trước / Sau là `IconButton` bị vô hiệu hóa ở đầu/cuối, kèm bộ đếm `aria-live="polite"`.
- Tôn trọng `prefers-reduced-motion` khi cuộn (`behavior: 'auto'` thay cho `'smooth'`, `DS-CORE-35`).

## Không nên

- Bật tự động chạy hoặc lặp vô hạn khiến người dùng mất kiểm soát (`DS-FR-11`).
- Ẩn nút Trước / Sau trên desktop hay bỏ hỗ trợ bàn phím.
