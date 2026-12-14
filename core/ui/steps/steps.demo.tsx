import { useState } from 'react';
import { Button } from '@core/ui/button/button';
import { Steps, type StepItem } from './steps';

export const title = 'Các bước';

const BOOKING_STEPS: readonly StepItem[] = [
  { label: 'Chọn ngày' },
  { label: 'Thông tin khách' },
  { label: 'Thanh toán' },
  { label: 'Xác nhận' },
];

const VERIFY_STEPS: readonly StepItem[] = [
  { label: 'Tạo tài khoản', description: 'Nhập email và mật khẩu' },
  {
    label: 'Xác minh danh tính và địa chỉ cư trú của người đại diện đặt chỗ',
    description: 'Tải ảnh giấy tờ tùy thân rõ nét',
  },
  { label: 'Hoàn tất thiết lập', description: 'Sẵn sàng đặt lịch ngay' },
];

export default function StepsDemo() {
  const [current, setCurrent] = useState(1);

  return (
    <div className="space-y-8">
      <section aria-labelledby="steps-booking" className="space-y-4">
        <h2 id="steps-booking" className="text-lg font-semibold text-text">
          Các bước đặt chỗ
        </h2>
        <Steps steps={BOOKING_STEPS} current={current} label="Các bước đặt chỗ" />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={current === 0}
            onClick={() => setCurrent((v) => Math.max(0, v - 1))}
          >
            Quay lại
          </Button>
          <Button
            variant="primary"
            size="sm"
            disabled={current >= BOOKING_STEPS.length - 1}
            onClick={() => setCurrent((v) => Math.min(BOOKING_STEPS.length - 1, v + 1))}
          >
            Tiếp tục
          </Button>
        </div>
      </section>

      <section aria-labelledby="steps-details" className="space-y-4">
        <h2 id="steps-details" className="text-lg font-semibold text-text">
          Kèm mô tả và nhãn dài
        </h2>
        <Steps steps={VERIFY_STEPS} current={2} label="Các bước xác minh tài khoản" />
      </section>
    </div>
  );
}
