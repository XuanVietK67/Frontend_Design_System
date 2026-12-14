import { useState } from 'react';
import { Field } from '@core/ui/field/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './select';

export const title = 'Danh sách chọn';

export default function SelectDemo() {
  const [status, setStatus] = useState('');
  const [smallPriority, setSmallPriority] = useState('medium');
  const [mediumPriority, setMediumPriority] = useState('high');

  return (
    <div className="space-y-8">
      <section aria-labelledby="select-default" className="space-y-3">
        <h2 id="select-default" className="text-lg font-semibold text-text">
          Biến thể
        </h2>
        <div className="max-w-sm">
          <Field label="Trạng thái đơn hàng">
            {({ required, ...p }) => (
              <Select value={status} onValueChange={setStatus} required={required}>
                <SelectTrigger {...p}>
                  <SelectValue placeholder="Chọn trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Chờ xử lý</SelectItem>
                  <SelectItem value="paid">Đã thanh toán</SelectItem>
                  <SelectItem value="cancelled">Đã hủy</SelectItem>
                </SelectContent>
              </Select>
            )}
          </Field>
        </div>
      </section>

      <section aria-labelledby="select-sizes" className="space-y-3">
        <h2 id="select-sizes" className="text-lg font-semibold text-text">
          Kích thước
        </h2>
        <div className="grid max-w-sm gap-4">
          <Field label="Mức độ ưu tiên cỡ nhỏ">
            {({ required, ...p }) => (
              <Select value={smallPriority} onValueChange={setSmallPriority} required={required}>
                <SelectTrigger {...p} size="sm">
                  <SelectValue placeholder="Chọn mức độ" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Thấp</SelectItem>
                  <SelectItem value="medium">Trung bình</SelectItem>
                  <SelectItem value="high">Cao</SelectItem>
                </SelectContent>
              </Select>
            )}
          </Field>

          <Field label="Mức độ ưu tiên cỡ mặc định">
            {({ required, ...p }) => (
              <Select value={mediumPriority} onValueChange={setMediumPriority} required={required}>
                <SelectTrigger {...p} size="md">
                  <SelectValue placeholder="Chọn mức độ" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Thấp</SelectItem>
                  <SelectItem value="medium">Trung bình</SelectItem>
                  <SelectItem value="high">Cao</SelectItem>
                </SelectContent>
              </Select>
            )}
          </Field>
        </div>
      </section>

      <section aria-labelledby="select-states" className="space-y-3">
        <h2 id="select-states" className="text-lg font-semibold text-text">
          Trạng thái
        </h2>
        <div className="grid max-w-sm gap-4">
          <Field label="Kênh bán hàng (vô hiệu)">
            {({ required, ...p }) => (
              <Select defaultValue="online" disabled required={required}>
                <SelectTrigger {...p}>
                  <SelectValue placeholder="Chọn kênh bán hàng" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="online">Trực tuyến</SelectItem>
                  <SelectItem value="store">Tại cửa hàng</SelectItem>
                </SelectContent>
              </Select>
            )}
          </Field>

          <Field label="Nhóm khách hàng" required error="Vui lòng chọn nhóm khách hàng">
            {({ required, ...p }) => (
              <Select required={required}>
                <SelectTrigger {...p}>
                  <SelectValue placeholder="Chọn nhóm khách hàng" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="enterprise">Doanh nghiệp</SelectItem>
                  <SelectItem value="sme">Vừa và nhỏ</SelectItem>
                  <SelectItem value="personal">Cá nhân</SelectItem>
                </SelectContent>
              </Select>
            )}
          </Field>
        </div>
      </section>
    </div>
  );
}
