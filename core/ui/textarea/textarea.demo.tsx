import { Field } from '@core/ui/field/field';
import { Textarea } from './textarea';

export const title = 'Ô nhập nhiều dòng';

export default function TextareaDemo() {
  return (
    <div className="max-w-md space-y-8">
      <section aria-labelledby="textarea-states" className="space-y-4">
        <h2 id="textarea-states" className="text-lg font-semibold text-text">
          Trạng thái
        </h2>

        <Field
          label="Ghi chú nội bộ"
          hint="Chỉ nhân viên vận hành nhìn thấy ghi chú này"
        >
          {(p) => <Textarea {...p} rows={3} placeholder="Nhập nội dung cần bàn giao..." />}
        </Field>

        <Field label="Ghi chú vô hiệu">
          {(p) => (
            <Textarea
              {...p}
              rows={2}
              disabled
              defaultValue="Đơn hàng đã chốt, không thể chỉnh sửa ghi chú."
            />
          )}
        </Field>

        <Field label="Lý do hoàn tiền" error="Vui lòng nhập ít nhất 10 ký tự" required>
          {(p) => <Textarea {...p} rows={2} defaultValue="Sai mã" />}
        </Field>
      </section>
    </div>
  );
}
