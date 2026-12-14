# Progress

## Khi nào dùng

- Hiển thị tiến độ hoàn thành liên tục theo tỷ lệ phần trăm (ví dụ: hoàn thành hồ sơ, tải tệp, đồng bộ dữ liệu) (`DS-FR-12`).

## Props

- `value`: `number` (bắt buộc) — giá trị hiện tại, tự kẹp trong `[0, max]`.
- `max`: `number` (mặc định `100`) — giá trị tối đa.
- `label`: `string` (bắt buộc) — nhãn hiển thị gắn với thanh tiến độ.
- `showValue`: `boolean` (mặc định `false`) — hiển thị tỷ lệ phần trăm định dạng qua `formatPercent`.

## A11y

- Dựng trên `radix-ui` `Progress`, tự gán `role="progressbar"`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax` và liên kết nhãn qua `aria-labelledby`.
- Chuyển động thanh tiến độ tắt khi người dùng bật `prefers-reduced-motion` (`DS-CORE-35`).

## Không nên

- Dùng `Progress` cho luồng gồm các bước rời rạc có tên từng bước (hãy dùng `Steps`).
- Ẩn nhãn mô tả khiến người dùng không biết thanh tiến độ đang đo tác vụ nào.
