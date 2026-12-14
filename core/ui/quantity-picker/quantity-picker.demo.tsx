import { useState } from 'react';
import { QuantityPicker } from './quantity-picker';

export const title = 'Chọn số lượng';

export default function QuantityPickerDemo() {
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);

  return (
    <div className="max-w-md space-y-6">
      <section aria-labelledby="quantity-guests" className="space-y-3">
        <h2 id="quantity-guests" className="text-lg font-semibold text-text">
          Số lượng khách
        </h2>
        <div className="divide-y divide-border rounded-lg border border-border bg-surface-raised px-4 py-2">
          <QuantityPicker
            label="Người lớn"
            hint="Từ 13 tuổi"
            value={adults}
            onValueChange={setAdults}
            min={1}
            max={16}
          />
          <QuantityPicker
            label="Trẻ em"
            hint="Từ 2 đến 12 tuổi"
            value={children}
            onValueChange={setChildren}
            min={0}
            max={15}
          />
          <QuantityPicker
            label="Em bé"
            hint="Dưới 2 tuổi"
            value={infants}
            onValueChange={setInfants}
            min={0}
            max={5}
          />
        </div>
      </section>
    </div>
  );
}
