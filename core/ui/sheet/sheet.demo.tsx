import { Badge } from '@core/ui/badge/badge';
import { Button } from '@core/ui/button/button';
import { Field } from '@core/ui/field/field';
import { Input } from '@core/ui/input/input';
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

export const title = 'Ngăn trượt bên';

const currencyFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
});

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

export default function SheetDemo() {
  return (
    <div className="space-y-8">
      <section aria-labelledby="sheet-variants" className="space-y-3">
        <h2 id="sheet-variants" className="text-lg font-semibold text-text">
          Biến thể
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="primary">Xem chi tiết</Button>
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Chi tiết khách hàng</SheetTitle>
                <SheetDescription>
                  Thông tin hợp đồng, trạng thái thanh toán và lịch sử gần nhất.
                </SheetDescription>
              </SheetHeader>
              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4 border-b border-border pb-2">
                  <dt className="text-text-muted">Khách hàng</dt>
                  <dd className="font-medium text-text">Công ty TNHH Minh Anh</dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-border pb-2">
                  <dt className="text-text-muted">Trạng thái</dt>
                  <dd>
                    <Badge variant="success">Đang hoạt động</Badge>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-border pb-2">
                  <dt className="text-text-muted">Doanh thu quý này</dt>
                  <dd className="font-medium tabular-nums text-text">
                    {currencyFormatter.format(124500000)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-text-muted">Đơn gần nhất</dt>
                  <dd className="tabular-nums text-text">
                    {dateFormatter.format(new Date(2026, 11, 14))}
                  </dd>
                </div>
              </dl>
              <SheetFooter>
                <SheetClose asChild>
                  <Button variant="outline">Đóng</Button>
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">Mở bộ lọc (bên trái)</Button>
            </SheetTrigger>
            <SheetContent side="left">
              <SheetHeader>
                <SheetTitle>Bộ lọc đơn hàng</SheetTitle>
                <SheetDescription>
                  Thu hẹp danh sách đơn hàng theo từ khóa tìm kiếm.
                </SheetDescription>
              </SheetHeader>
              <div className="space-y-4">
                <Field label="Mã đơn hàng">
                  {(p) => <Input {...p} placeholder="Ví dụ: DH-2026-001" />}
                </Field>
              </div>
              <SheetFooter>
                <SheetClose asChild>
                  <Button variant="outline">Hủy</Button>
                </SheetClose>
                <SheetClose asChild>
                  <Button variant="primary">Áp dụng bộ lọc</Button>
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </div>
      </section>
    </div>
  );
}
