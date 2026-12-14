import { useState } from 'react';
import { AlertCircle, CheckCircle2, Clock, Info } from 'lucide-react';
import { Button } from '@core/ui/button/button';
import { Badge } from './badge';

export const title = 'Nhãn trạng thái';

const STATUS_CYCLE = [
  { variant: 'info', label: 'Mới' },
  { variant: 'warning', label: 'Chờ xử lý' },
  { variant: 'success', label: 'Đã thanh toán' },
  { variant: 'danger', label: 'Quá hạn' },
] as const;

export default function BadgeDemo() {
  const [step, setStep] = useState(0);
  const current = STATUS_CYCLE[step] ?? STATUS_CYCLE[0];

  return (
    <div className="space-y-8">
      <section aria-labelledby="badge-variants" className="space-y-3">
        <h2 id="badge-variants" className="text-lg font-semibold text-text">
          Biến thể
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="neutral">Bản nháp</Badge>
          <Badge variant="success">Đã thanh toán</Badge>
          <Badge variant="warning">Chờ xử lý</Badge>
          <Badge variant="danger">Quá hạn</Badge>
          <Badge variant="info">Mới</Badge>
        </div>
      </section>

      <section aria-labelledby="badge-icons" className="space-y-3">
        <h2 id="badge-icons" className="text-lg font-semibold text-text">
          Kèm biểu tượng
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="success">
            <CheckCircle2 aria-hidden="true" />
            Đã thanh toán
          </Badge>
          <Badge variant="warning">
            <Clock aria-hidden="true" />
            Chờ xử lý
          </Badge>
          <Badge variant="danger">
            <AlertCircle aria-hidden="true" />
            Quá hạn
          </Badge>
          <Badge variant="info">
            <Info aria-hidden="true" />
            Mới
          </Badge>
        </div>
      </section>

      <section aria-labelledby="badge-states" className="space-y-3">
        <h2 id="badge-states" className="text-lg font-semibold text-text">
          Trạng thái
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant={current.variant}>{current.label}</Badge>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setStep((s) => (s + 1) % STATUS_CYCLE.length)}
          >
            Chuyển trạng thái mẫu
          </Button>
        </div>
      </section>
    </div>
  );
}
