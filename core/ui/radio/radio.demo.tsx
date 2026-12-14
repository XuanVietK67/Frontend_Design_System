import { useId } from 'react';
import { RadioGroup, RadioGroupItem } from './radio';

export const title = 'Nút chọn đơn';

export default function RadioDemo() {
  const baseId = useId();

  return (
    <div className="max-w-md space-y-8">
      <section aria-labelledby="radio-states" className="space-y-6">
        <h2 id="radio-states" className="text-lg font-semibold text-text">
          Trạng thái
        </h2>

        <div className="space-y-2">
          <p id={`${baseId}-payment-label`} className="text-sm font-medium text-text">
            Phương thức thanh toán
          </p>
          <RadioGroup defaultValue="transfer" aria-labelledby={`${baseId}-payment-label`}>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="transfer" id={`${baseId}-transfer`} />
              <label htmlFor={`${baseId}-transfer`} className="cursor-pointer text-sm text-text">
                Chuyển khoản
              </label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="cash" id={`${baseId}-cash`} />
              <label htmlFor={`${baseId}-cash`} className="cursor-pointer text-sm text-text">
                Tiền mặt
              </label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="card" id={`${baseId}-card`} />
              <label htmlFor={`${baseId}-card`} className="cursor-pointer text-sm text-text">
                Thẻ
              </label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-2">
          <p id={`${baseId}-disabled-label`} className="text-sm font-medium text-text">
            Chu kỳ đối soát (vô hiệu)
          </p>
          <RadioGroup defaultValue="month" disabled aria-labelledby={`${baseId}-disabled-label`}>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="week" id={`${baseId}-week`} />
              <label htmlFor={`${baseId}-week`} className="text-sm text-text-muted">
                Hằng tuần
              </label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="month" id={`${baseId}-month`} />
              <label htmlFor={`${baseId}-month`} className="text-sm text-text-muted">
                Hằng tháng
              </label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-2">
          <p id={`${baseId}-invalid-label`} className="text-sm font-medium text-text">
            Hình thức giao hàng (lỗi)
          </p>
          <RadioGroup
            aria-labelledby={`${baseId}-invalid-label`}
            aria-describedby={`${baseId}-invalid-msg`}
          >
            <div className="flex items-center gap-2">
              <RadioGroupItem value="standard" id={`${baseId}-std`} aria-invalid="true" />
              <label htmlFor={`${baseId}-std`} className="cursor-pointer text-sm text-text">
                Giao tiêu chuẩn
              </label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="express" id={`${baseId}-exp`} aria-invalid="true" />
              <label htmlFor={`${baseId}-exp`} className="cursor-pointer text-sm text-text">
                Giao hỏa tốc
              </label>
            </div>
          </RadioGroup>
          <p id={`${baseId}-invalid-msg`} className="text-xs text-status-danger">
            Vui lòng chọn một hình thức giao hàng
          </p>
        </div>
      </section>
    </div>
  );
}
