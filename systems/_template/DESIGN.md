# Đặc tả hệ thống thiết kế — `<Tên hệ thống>`

> Đây là tệp mẫu. Khi tạo một system mới trong `systems/<id>/`, hãy điền đầy đủ các mục bên dưới và xóa các dòng hướng dẫn. Không đưa tên sản phẩm tham chiếu, logo hoặc màu thương hiệu độc quyền vào tệp này (chỉ ghi sản phẩm tham chiếu trong `analysis.md`).

## 1. Mục tiêu và ngữ cảnh sử dụng

- **Loại sản phẩm phù hợp:** (ví dụ: ứng dụng quản trị dữ liệu, công cụ làm việc nhóm, cổng dịch vụ khách hàng…)
- **Khi nên chọn system này:** (nêu 2–3 tiêu chí rõ ràng giúp agent Plan chọn đúng)
- **Khi không nên chọn:** (trường hợp mật độ, sắc thái hoặc bố cục không phù hợp)

## 2. Nguyên tắc thị giác

- **Tông màu và phân cấp bề mặt:** (mô tả cách phân biệt `surface`, `surface-raised`, `surface-muted` và vai trò màu nhấn `action-primary`)
- **Kiểu chữ và nhịp đọc:** (font chữ có hỗ trợ tiếng Việt, cỡ chữ mặc định, độ tương phản tiêu đề và nội dung)
- **Mật độ và khoảng cách:** (nhấn mạnh chiều cao điều khiển, khoảng đệm card, độ thoáng của bảng và danh sách)
- **Bo góc, viền và đổ bóng:** (mức độ phẳng hay nổi, cách tách lớp giữa chế độ sáng và tối)

## 3. Quy tắc riêng (`DS-<MÃ>-xx`)

Mọi quy tắc chung trong `core/RULES.md` mặc định có hiệu lực. Bổ sung các quy tắc kiểm chứng được dành riêng cho system này theo mã `DS-<MÃ>-01`, `DS-<MÃ>-02`…

- **DS-<MÃ>-01** (Mô tả quy tắc cụ thể, ngắn gọn, có tiêu chí đạt/không đạt). Kiểm bằng: review.
- **DS-<MÃ>-02** (Mô tả quy tắc về bố cục, mật độ hoặc hành vi tương tác đặc trưng). Kiểm bằng: review.

## 4. Pattern đi kèm

Liệt kê các pattern đặt trong `systems/<id>/patterns/` và tình huống sử dụng của từng pattern:

| Pattern | Trang demo | Khi nào dùng |
|---|---|---|
| *(chưa có)* | — | — |
