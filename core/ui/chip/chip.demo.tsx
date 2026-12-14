import { useState } from 'react';
import { Chip, ChipGroup } from './chip';

export const title = 'Thẻ lọc';

const AMENITIES = [
  { value: 'wifi', label: 'Wi-Fi miễn phí' },
  { value: 'pool', label: 'Bể bơi' },
  { value: 'parking', label: 'Chỗ đỗ xe' },
  { value: 'pets', label: 'Cho phép thú cưng' },
  { value: 'kitchen', label: 'Bếp riêng' },
  { value: 'free-cancel', label: 'Hủy miễn phí' },
] as const;

const PROPERTY_TYPES = [
  { value: 'all', label: 'Tất cả' },
  { value: 'house', label: 'Nhà riêng' },
  { value: 'apartment', label: 'Căn hộ' },
  { value: 'hotel', label: 'Khách sạn' },
] as const;

export default function ChipDemo() {
  const [amenities, setAmenities] = useState<string[]>(['wifi']);
  const [propertyType, setPropertyType] = useState<string>('all');

  return (
    <div className="space-y-8">
      <section aria-labelledby="chip-multiple" className="space-y-3">
        <h2 id="chip-multiple" className="text-lg font-semibold text-text">
          Tiện nghi
        </h2>
        <ChipGroup
          type="multiple"
          label="Tiện nghi"
          value={amenities}
          onValueChange={setAmenities}
        >
          {AMENITIES.map((item) => (
            <Chip key={item.value} value={item.value}>
              {item.label}
            </Chip>
          ))}
        </ChipGroup>
      </section>

      <section aria-labelledby="chip-single" className="space-y-3">
        <h2 id="chip-single" className="text-lg font-semibold text-text">
          Loại chỗ ở
        </h2>
        <ChipGroup
          type="single"
          label="Loại chỗ ở"
          value={propertyType}
          onValueChange={setPropertyType}
        >
          {PROPERTY_TYPES.map((item) => (
            <Chip key={item.value} value={item.value}>
              {item.label}
            </Chip>
          ))}
        </ChipGroup>
      </section>
    </div>
  );
}
