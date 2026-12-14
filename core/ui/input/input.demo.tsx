import { Field } from '@core/ui/field/field';
import { Input } from './input';

export const title = 'Ô nhập liệu';

export default function InputDemo() {
  return (
    <div className="max-w-md space-y-8">
      <section aria-labelledby="input-sizes" className="space-y-4">
        <h2 id="input-sizes" className="text-lg font-semibold text-text">
          Kích thước
        </h2>

        <Field label="Mã đơn hàng (nhỏ)">
          {(p) => <Input {...p} size="sm" placeholder="DH-2026-001" />}
        </Field>

        <Field label="Email khách hàng" hint="Ví dụ: an.nguyen@congty.vn">
          {(p) => <Input {...p} size="md" type="email" placeholder="an.nguyen@congty.vn" />}
        </Field>

        <Field label="Tên công ty (lớn)">
          {(p) => <Input {...p} size="lg" placeholder="Công ty cổ phần ABC" />}
        </Field>
      </section>

      <section aria-labelledby="input-states" className="space-y-4">
        <h2 id="input-states" className="text-lg font-semibold text-text">
          Trạng thái
        </h2>

        <Field label="Trạng thái chỉ đọc">
          {(p) => <Input {...p} readOnly defaultValue="KH-00482" />}
        </Field>

        <Field label="Trạng thái vô hiệu">
          {(p) => <Input {...p} disabled defaultValue="Không thể chỉnh sửa" />}
        </Field>

        <Field label="Số điện thoại" error="Số điện thoại cần 10 chữ số" required>
          {(p) => <Input {...p} type="tel" defaultValue="09123" />}
        </Field>
      </section>
    </div>
  );
}
