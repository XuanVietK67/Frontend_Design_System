import { useId, useState } from 'react';
import { Checkbox } from './checkbox';

export const title = 'Hộp kiểm';

export default function CheckboxDemo() {
  const baseId = useId();
  const [emailNotify, setEmailNotify] = useState<boolean | 'indeterminate'>(false);
  const [selectAll, setSelectAll] = useState<boolean | 'indeterminate'>('indeterminate');

  return (
    <div className="max-w-md space-y-8">
      <section aria-labelledby="cb-states" className="space-y-3">
        <h2 id="cb-states" className="text-lg font-semibold text-text">
          Trạng thái
        </h2>

        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Checkbox
              id={`${baseId}-email`}
              checked={emailNotify}
              onCheckedChange={setEmailNotify}
            />
            <label htmlFor={`${baseId}-email`} className="cursor-pointer text-sm text-text">
              Nhận thông báo qua email
            </label>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox id={`${baseId}-checked`} defaultChecked />
            <label htmlFor={`${baseId}-checked`} className="cursor-pointer text-sm text-text">
              Đã chọn mặc định
            </label>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id={`${baseId}-indeterminate`}
              checked={selectAll}
              onCheckedChange={setSelectAll}
            />
            <label htmlFor={`${baseId}-indeterminate`} className="cursor-pointer text-sm text-text">
              Chọn một phần danh sách
            </label>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox id={`${baseId}-disabled`} disabled />
            <label htmlFor={`${baseId}-disabled`} className="text-sm text-text-muted">
              Vô hiệu (chưa chọn)
            </label>
          </div>

          <div className="flex items-center gap-2">
            <Checkbox id={`${baseId}-disabled-checked`} disabled defaultChecked />
            <label htmlFor={`${baseId}-disabled-checked`} className="text-sm text-text-muted">
              Vô hiệu (đã chọn)
            </label>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Checkbox
                id={`${baseId}-invalid`}
                aria-invalid="true"
                aria-describedby={`${baseId}-invalid-msg`}
              />
              <label htmlFor={`${baseId}-invalid`} className="cursor-pointer text-sm text-text">
                Xác nhận điều khoản xử lý dữ liệu
              </label>
            </div>
            <p id={`${baseId}-invalid-msg`} className="pl-8 text-xs text-status-danger">
              Vui lòng xác nhận trước khi tiếp tục
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
