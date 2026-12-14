import { useState } from 'react';
import { Button } from '@core/ui/button/button';
import { Chip, ChipGroup } from '@core/ui/chip/chip';
import { QuantityPicker } from '@core/ui/quantity-picker/quantity-picker';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './sheet';

export const title = 'Bottom sheet';

const AMENITIES = [
  { value: 'wifi', label: 'Wi-Fi miễn phí' },
  { value: 'pool', label: 'Bể bơi' },
  { value: 'parking', label: 'Chỗ đỗ xe' },
  { value: 'pets', label: 'Cho phép thú cưng' },
  { value: 'kitchen', label: 'Bếp riêng' },
  { value: 'free-cancel', label: 'Hủy miễn phí' },
] as const;

export default function BottomSheetDemo() {
  const [amenities, setAmenities] = useState<string[]>(['wifi', 'pool']);
  const [bedrooms, setBedrooms] = useState(2);

  const handleReset = () => {
    setAmenities([]);
    setBedrooms(0);
  };

  return (
    <div className="space-y-6">
      <section aria-labelledby="bottom-sheet-filter" className="space-y-3">
        <h2 id="bottom-sheet-filter" className="text-lg font-semibold text-text">
          Bộ lọc từ cạnh dưới
        </h2>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="primary">Bộ lọc</Button>
          </SheetTrigger>
          <SheetContent side="bottom">
            <SheetHeader>
              <SheetTitle>Bộ lọc</SheetTitle>
              <SheetDescription>
                Chọn tiện nghi và số phòng ngủ phù hợp với chuyến đi của bạn.
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-text">Tiện nghi</p>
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
              </div>

              <div className="border-t border-border pt-4">
                <QuantityPicker
                  label="Phòng ngủ"
                  hint="Số phòng ngủ tối thiểu"
                  value={bedrooms}
                  onValueChange={setBedrooms}
                  min={0}
                  max={10}
                />
              </div>
            </div>

            <SheetFooter className="border-t border-border pt-4 sm:justify-between">
              <Button variant="ghost" onClick={handleReset}>
                Xóa tất cả
              </Button>
              <SheetClose asChild>
                <Button variant="primary">Hiện 24 chỗ ở</Button>
              </SheetClose>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </section>
    </div>
  );
}
