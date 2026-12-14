import { useState } from 'react';
import { Field } from '@core/ui/field/field';
import { Combobox, type ComboboxOption } from './combobox';

export const title = 'Hộp chọn có tìm kiếm';

const BRANCH_OPTIONS: ComboboxOption[] = [
  { value: 'hn', label: 'Hà Nội' },
  { value: 'hcm', label: 'TP. Hồ Chí Minh' },
  { value: 'dn', label: 'Đà Nẵng' },
  { value: 'hp', label: 'Hải Phòng' },
  { value: 'ct', label: 'Cần Thơ' },
];

const WAREHOUSE_OPTIONS: ComboboxOption[] = [
  { value: 'kho-bac', label: 'Kho miền Bắc' },
  { value: 'kho-trung', label: 'Kho miền Trung' },
  { value: 'kho-nam', label: 'Kho miền Nam' },
];

export default function ComboboxDemo() {
  const [branch, setBranch] = useState('');
  const [smallWarehouse, setSmallWarehouse] = useState('kho-bac');
  const [mediumWarehouse, setMediumWarehouse] = useState('kho-nam');

  return (
    <div className="space-y-8">
      <section aria-labelledby="combobox-default" className="space-y-3">
        <h2 id="combobox-default" className="text-lg font-semibold text-text">
          Biến thể
        </h2>
        <div className="max-w-sm">
          <Field label="Chi nhánh" hint="Hỗ trợ gõ không dấu, ví dụ: da nang.">
            {(p) => (
              <Combobox
                {...p}
                options={BRANCH_OPTIONS}
                value={branch}
                onValueChange={setBranch}
                placeholder="Chọn chi nhánh"
                searchPlaceholder="Tìm chi nhánh…"
                emptyText="Không tìm thấy chi nhánh"
              />
            )}
          </Field>
        </div>
      </section>

      <section aria-labelledby="combobox-sizes" className="space-y-3">
        <h2 id="combobox-sizes" className="text-lg font-semibold text-text">
          Kích thước
        </h2>
        <div className="grid max-w-sm gap-4">
          <Field label="Kho nhận hàng cỡ nhỏ">
            {(p) => (
              <Combobox
                {...p}
                size="sm"
                options={WAREHOUSE_OPTIONS}
                value={smallWarehouse}
                onValueChange={setSmallWarehouse}
                placeholder="Chọn kho"
                searchPlaceholder="Tìm kho…"
                emptyText="Không tìm thấy kho"
              />
            )}
          </Field>
          <Field label="Kho nhận hàng cỡ mặc định">
            {(p) => (
              <Combobox
                {...p}
                size="md"
                options={WAREHOUSE_OPTIONS}
                value={mediumWarehouse}
                onValueChange={setMediumWarehouse}
                placeholder="Chọn kho"
                searchPlaceholder="Tìm kho…"
                emptyText="Không tìm thấy kho"
              />
            )}
          </Field>
        </div>
      </section>

      <section aria-labelledby="combobox-states" className="space-y-3">
        <h2 id="combobox-states" className="text-lg font-semibold text-text">
          Trạng thái
        </h2>
        <div className="grid max-w-sm gap-4">
          <Field label="Khu vực giao hàng (vô hiệu)">
            {(p) => (
              <Combobox
                {...p}
                disabled
                options={WAREHOUSE_OPTIONS}
                value="kho-trung"
                placeholder="Chọn khu vực"
                searchPlaceholder="Tìm khu vực…"
                emptyText="Không tìm thấy khu vực"
              />
            )}
          </Field>
          <Field label="Điểm bán" required error="Vui lòng chọn một điểm bán">
            {(p) => (
              <Combobox
                {...p}
                options={WAREHOUSE_OPTIONS}
                value=""
                placeholder="Chọn điểm bán"
                searchPlaceholder="Tìm điểm bán…"
                emptyText="Không tìm thấy điểm bán"
              />
            )}
          </Field>
        </div>
      </section>
    </div>
  );
}
