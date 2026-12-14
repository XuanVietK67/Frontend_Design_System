import { Input } from '@core/ui/input/input';
import { Field } from './field';

export const title = 'Trường nhập liệu';

export default function FieldDemo() {
  return (
    <div className="max-w-md space-y-8">
      <section aria-labelledby="field-states" className="space-y-4">
        <h2 id="field-states" className="text-lg font-semibold text-text">
          Trạng thái
        </h2>

        <Field label="Tên khách hàng" required>
          {(p) => <Input {...p} placeholder="Nhập họ tên hoặc tên công ty" />}
        </Field>

        <Field
          label="Email liên hệ"
          hint="Ví dụ: an.nguyen@congty.vn"
        >
          {(p) => <Input {...p} type="email" defaultValue="an.nguyen@congty.vn" />}
        </Field>

        <Field
          label="Số điện thoại"
          hint="Nhập 10 chữ số, không có khoảng trắng"
          error="Số điện thoại cần 10 chữ số"
          required
        >
          {(p) => <Input {...p} type="tel" defaultValue="09012" />}
        </Field>
      </section>
    </div>
  );
}
