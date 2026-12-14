import { useState } from 'react';
import { Button } from '@core/ui/button/button';
import { Progress } from './progress';

export const title = 'Tiến độ';

export default function ProgressDemo() {
  const [syncValue, setSyncValue] = useState(40);

  return (
    <div className="max-w-lg space-y-8">
      <section aria-labelledby="progress-basic" className="space-y-4">
        <h2 id="progress-basic" className="text-lg font-semibold text-text">
          Tiến độ cơ bản
        </h2>
        <div className="space-y-6">
          <Progress label="Hoàn thành hồ sơ" value={60} showValue />
          <Progress label="Tải ảnh lên" value={30} />
        </div>
      </section>

      <section aria-labelledby="progress-interactive" className="space-y-4">
        <h2 id="progress-interactive" className="text-lg font-semibold text-text">
          Cập nhật trạng thái
        </h2>
        <Progress label="Đồng bộ dữ liệu chuyến đi" value={syncValue} showValue />
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={syncValue >= 100}
            onClick={() => setSyncValue((v) => Math.min(100, v + 20))}
          >
            Tăng 20%
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={syncValue === 0}
            onClick={() => setSyncValue(0)}
          >
            Đặt lại
          </Button>
        </div>
      </section>
    </div>
  );
}
