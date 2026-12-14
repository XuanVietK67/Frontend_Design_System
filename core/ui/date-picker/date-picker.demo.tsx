import { useState } from 'react';
import { Field } from '@core/ui/field/field';
import { DatePicker } from './date-picker';
import { DateRangePicker, type DateRange } from './date-range-picker';

export const title = 'Chọn ngày';

const DEFAULT_MONTH = new Date(2027, 0, 1);
const DISABLED_BEFORE = { before: new Date(2027, 0, 5) };

export default function DatePickerDemo() {
  const [checkIn, setCheckIn] = useState<Date | undefined>(() => new Date(2027, 0, 13));
  const [stayRange, setStayRange] = useState<DateRange | undefined>(() => ({
    from: new Date(2027, 0, 12),
    to: new Date(2027, 0, 15),
  }));

  return (
    <div className="max-w-sm space-y-8">
      <section aria-labelledby="date-picker-single" className="space-y-4">
        <h2 id="date-picker-single" className="text-lg font-semibold text-text">
          Chọn một ngày
        </h2>
        <Field label="Ngày nhận phòng" hint="Đặt từ 05/01/2027 trở đi">
          {(p) => (
            <DatePicker
              {...p}
              value={checkIn}
              onValueChange={setCheckIn}
              defaultMonth={DEFAULT_MONTH}
              disabled={DISABLED_BEFORE}
            />
          )}
        </Field>
      </section>

      <section aria-labelledby="date-picker-range" className="space-y-4">
        <h2 id="date-picker-range" className="text-lg font-semibold text-text">
          Chọn khoảng ngày
        </h2>
        <Field label="Ngày ở" hint="Chọn ngày nhận phòng và ngày trả phòng">
          {(p) => (
            <DateRangePicker
              {...p}
              value={stayRange}
              onValueChange={setStayRange}
              defaultMonth={DEFAULT_MONTH}
              disabled={DISABLED_BEFORE}
            />
          )}
        </Field>
      </section>
    </div>
  );
}
