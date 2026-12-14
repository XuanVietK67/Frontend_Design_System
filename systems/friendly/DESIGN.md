# Đặc tả hệ thống thiết kế — `friendly`

Hệ thống thiết kế dành cho ứng dụng người dùng cuối: sạch, thân thiện, nhiều khoảng trắng và thiết kế ưu tiên thiết bị di động (mobile-first). Toàn bộ khác biệt thị giác đi qua bộ token trong `systems/friendly/tokens.css`, dùng chung hệ component `core/ui`.

## Khi nào dùng

- Ứng dụng đặt chỗ, đặt lịch dịch vụ, mua sắm chọn lọc, lập kế hoạch cá nhân và nội dung tiêu dùng nhẹ.
- Sản phẩm có người dùng cuối thao tác thường xuyên trên điện thoại, cần ảnh làm điểm nhấn và quy trình rõ từng bước.
- Giao diện cần cả chế độ sáng và tối với vùng chạm rộng, dễ đọc ở cỡ chữ 16px.

## Khi không dùng

- Bảng dữ liệu nhiều cột dày đặc, hệ thống quản trị nội bộ, CRM, tài chính doanh nghiệp hay công cụ lập trình (dùng `workspace`).
- Màn hình cần hai mức mật độ `compact`/`comfortable` để hiển thị dày đặc thông tin trên một khung nhìn.

## Nguyên tắc thị giác

- **Màu và bề mặt:** Nền trắng ấm và chữ gần đen ấm ở chế độ sáng (than ấm ở chế độ tối), kết hợp một màu nhấn duy nhất (tím mận ấm) cho hành động chính, trạng thái chọn và vòng focus; 6 cặp `category-1..6` pastel ấm hỗ trợ phân loại và ảnh thay thế.
- **Typography:** Font Plus Jakarta Sans Variable (tự host, đủ glyph tiếng Việt), chữ cơ sở `16px` (`sm` và `base` đều `1rem`), độ cao dòng ~1.5 cho thân văn và ~1.2 cho tiêu đề.
- **Mật độ duy nhất:** Thiết kế mobile-first với vùng chạm tối thiểu 44px (`control-h-sm: 2.75rem`, `control-h-md: 3rem`, `control-h-lg: 3.5rem`), không chuyển đổi `data-density`.
- **Hình khối và đổ bóng:** Bo góc mềm (`rounded-md` 12px, `rounded-lg` 16px, `rounded-xl` 24px), đổ bóng mềm lan rộng có độ mờ thấp; thẻ nội dung được dùng `shadow-sm` để tạo lớp nổi nhẹ.

## Art direction

- **Tỷ lệ khung ảnh theo vai trò:** Thẻ danh sách dùng `4:3` (`landscape`) hoặc `1:1` (`square`); bộ sưu tập chi tiết dùng `3:2` (`wide`); ảnh chân dung dùng `3:4` (`portrait`).
- **Crop và bo góc:** Ảnh luôn dùng `object-cover` căn giữa, không méo hình, không viền đen; bo góc đồng bộ với khối chứa (`rounded-lg` cho ảnh thẻ, `rounded-xl` cho gallery).
- **Chữ và hành động trên ảnh:** Không đặt chữ trần lên ảnh; nhãn nổi dùng pill nền đặc `surface-raised`; nút hành động trên ảnh là `IconButton` có tên truy cập và `aria-pressed` khi bật/tắt.
- **Ảnh thay thế:** Khi chưa có ảnh thật, hiển thị `ImagePlaceholder` đúng tỷ lệ với tông `category-1..6`; ảnh nội dung có `alt` mô tả, ảnh trang trí để `alt=""`.

## Quy tắc riêng (DS-FR)

Mọi quy tắc chung trong `core/RULES.md` (`DS-CORE-01..62`) mặc định có hiệu lực. Bổ sung 12 quy tắc dành riêng cho `friendly`:

- **DS-FR-01** Mobile-first: dựng ở chiều rộng 390px trước; vùng chạm tối thiểu 44×44px (điều khiển từ `control-h-sm` trở lên); chữ nội dung và trường nhập ≥ 16px. Kiểm bằng: e2e, review.
- **DS-FR-02** Ảnh tuân theo tỷ lệ vai trò (thẻ 4:3 hoặc 1:1, gallery 3:2, chân dung 3:4), dùng `object-cover`, không méo hình, không viền đen và bo góc theo khối chứa. Kiểm bằng: review.
- **DS-FR-03** Không đặt chữ trực tiếp lên ảnh; nhãn nổi trên ảnh phải nằm trong pill nền `surface-raised`; hành động trên ảnh dùng `IconButton` có nhãn truy cập và `aria-pressed` khi bật/tắt. Kiểm bằng: review, e2e.
- **DS-FR-04** Khi chưa có ảnh thật, dùng `ImagePlaceholder` đúng tỷ lệ của ảnh thật; ảnh nội dung có `alt` mô tả rõ, ảnh trang trí dùng `alt=""`. Kiểm bằng: review.
- **DS-FR-05** Microcopy xưng "bạn", câu ngắn gọn, nhãn nút bắt đầu bằng động từ ("Đặt chỗ", "Lưu vào yêu thích"); thông báo lỗi nêu rõ việc cần làm, không đổ lỗi; không dùng emoji trong nhãn điều khiển và không dùng dấu chấm than liên tiếp. Kiểm bằng: review.
- **DS-FR-06** Giữ khoảng trắng rộng: đệm vùng nội dung tối thiểu `p-4` ở mobile và `p-6` từ `md`; các khối cách nhau tối thiểu `gap-6`; mỗi màn hình chỉ có một hành động chính. Kiểm bằng: review.
- **DS-FR-07** Dưới breakpoint `md`, bộ lọc và danh sách lựa chọn mở bằng bottom sheet (`SheetContent side="bottom"`); dialog giữa màn hình chỉ dùng cho xác nhận. Kiểm bằng: review.
- **DS-FR-08** Chi tiết chỉ hiện khi cần: mô tả dài hoặc bộ lọc nâng cao ẩn sau nút "Xem thêm" hoặc trong sheet; không đặt thông tin hay thao tác chỉ hiện khi hover. Kiểm bằng: review.
- **DS-FR-09** Chọn ngày bằng `DatePicker`/`DateRangePicker` (ngày không đặt được ở trạng thái disabled); chọn số lượng bằng `QuantityPicker` có giới hạn `min`/`max`; đánh giá hiển thị điểm số kèm số lượt, không chỉ hiển thị sao. Kiểm bằng: review, e2e.
- **DS-FR-10** Bộ lọc nhanh dùng `ChipGroup`: cuộn ngang mượt ở mobile, xuống dòng từ `md`; mục đang chọn luôn có dấu check kèm màu và viền để không truyền đạt chỉ bằng màu sắc. Kiểm bằng: e2e.
- **DS-FR-11** `Carousel` không tự chạy và không lặp vòng; luôn có nút "Trước" / "Sau" và hỗ trợ điều hướng bằng phím mũi tên. Kiểm bằng: e2e.
- **DS-FR-12** Luồng nhiều bước hiển thị bằng `Steps` (bước hiện tại gắn `aria-current="step"`); tiến độ liên tục không theo bước dùng `Progress` có nhãn hiển thị. Kiểm bằng: review, e2e.

## Anti-pattern

- Đặt cỡ chữ trường nhập nhỏ hơn 16px làm trình duyệt di động tự phóng to khi gõ.
- Đặt chữ trắng trực tiếp lên ảnh chụp không có nền đặc `surface-raised` khiến tương phản sụt dưới chuẩn WCAG AA.
- Hiển thị nút thao tác nhỏ hơn 44px ở mobile hoặc nhồi nhiều nút hành động chính cạnh nhau.
- Bật tự động chuyển slide trên carousel hoặc chỉ hiện số sao mà bỏ qua điểm số và số lượt đánh giá.
- Dùng emoji thay cho biểu tượng trong nhãn nút, hoặc viết thông báo lỗi chung chung mang tính trách móc.

## Cài đặt

1. Cài gói font tự host và import ở điểm vào ứng dụng (ví dụ `main.tsx`):

```bash
npm install @fontsource-variable/plus-jakarta-sans
```

```ts
import '@fontsource-variable/plus-jakarta-sans/index.css';
```

2. Nạp `core/tokens/theme.css` và `systems/friendly/tokens.css` vào CSS gốc của sản phẩm.
3. `friendly` chỉ có một mật độ mobile-first mặc định (không cần gắn thuộc tính `data-density`).
4. Chuyển chế độ tối bằng cách gắn class `dark` trên `<html>`.

## Pattern đi kèm

Các pattern đặc thù của `friendly` (tìm kiếm, chi tiết, đặt chỗ nhiều bước, trang Hôm nay) sẽ được bổ sung ở #6. Hiện tại có thể dựng trực tiếp từ `core/ui`.
