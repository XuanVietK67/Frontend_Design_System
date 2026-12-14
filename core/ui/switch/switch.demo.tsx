import { useId, useState } from 'react';
import { Switch } from './switch';

export const title = 'Công tắc';

export default function SwitchDemo() {
  const baseId = useId();
  const [autoAssign, setAutoAssign] = useState(true);

  return (
    <div className="max-w-md space-y-8">
      <section aria-labelledby="switch-sizes" className="space-y-3">
        <h2 id="switch-sizes" className="text-lg font-semibold text-text">
          Kích thước
        </h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Switch id={`${baseId}-sm`} size="sm" defaultChecked />
            <label htmlFor={`${baseId}-sm`} className="cursor-pointer text-sm text-text">
              Cỡ nhỏ (sm)
            </label>
          </div>
          <div className="flex items-center gap-3">
            <Switch
              id={`${baseId}-md`}
              size="md"
              checked={autoAssign}
              onCheckedChange={setAutoAssign}
            />
            <label htmlFor={`${baseId}-md`} className="cursor-pointer text-sm text-text">
              Tự động gán người phụ trách
            </label>
          </div>
        </div>
      </section>

      <section aria-labelledby="switch-states" className="space-y-3">
        <h2 id="switch-states" className="text-lg font-semibold text-text">
          Trạng thái
        </h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <Switch id={`${baseId}-off`} />
            <label htmlFor={`${baseId}-off`} className="cursor-pointer text-sm text-text">
              Đang tắt
            </label>
          </div>
          <div className="flex items-center gap-3">
            <Switch id={`${baseId}-disabled-off`} disabled />
            <label htmlFor={`${baseId}-disabled-off`} className="text-sm text-text-muted">
              Vô hiệu (đang tắt)
            </label>
          </div>
          <div className="flex items-center gap-3">
            <Switch id={`${baseId}-disabled-on`} disabled defaultChecked />
            <label htmlFor={`${baseId}-disabled-on`} className="text-sm text-text-muted">
              Vô hiệu (đang bật)
            </label>
          </div>
        </div>
      </section>
    </div>
  );
}
