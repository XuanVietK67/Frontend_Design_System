import { AlertTriangle, Users } from 'lucide-react';
import { Badge } from '@core/ui/badge/badge';
import { Button } from '@core/ui/button/button';
import { EmptyState } from '@core/ui/empty-state/empty-state';
import { Skeleton } from '@core/ui/skeleton/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './table';

export const title = 'Bảng dữ liệu';

const currencyFormat = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
});

const dateFormat = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

const CUSTOMERS = [
  {
    id: 'kh-1',
    name: 'Công ty Cổ phần Minh Tâm',
    status: { variant: 'success' as const, label: 'Đã thanh toán' },
    revenue: 125400000,
    lastOrder: new Date('2026-12-10'),
    selected: true,
  },
  {
    id: 'kh-2',
    name: 'TNHH Thương mại Hải Âu',
    status: { variant: 'warning' as const, label: 'Chờ xử lý' },
    revenue: 48200000,
    lastOrder: new Date('2026-12-12'),
    selected: false,
  },
  {
    id: 'kh-3',
    name: 'Công ty Công nghệ Việt Tiến',
    status: { variant: 'danger' as const, label: 'Quá hạn' },
    revenue: 86750000,
    lastOrder: new Date('2026-11-28'),
    selected: false,
  },
  {
    id: 'kh-4',
    name: 'Hợp tác xã Nông sản Sông Lam',
    status: { variant: 'info' as const, label: 'Mới' },
    revenue: 19500000,
    lastOrder: new Date('2026-12-13'),
    selected: false,
  },
  {
    id: 'kh-5',
    name: 'Công ty Vận tải Phương Nam',
    status: { variant: 'success' as const, label: 'Đã thanh toán' },
    revenue: 214900000,
    lastOrder: new Date('2026-12-14'),
    selected: false,
  },
];

export default function TableDemo() {
  return (
    <div className="space-y-8">
      <section aria-labelledby="table-success" className="space-y-3">
        <h2 id="table-success" className="text-lg font-semibold text-text">
          Danh sách khách hàng
        </h2>
        <Table label="Danh sách khách hàng doanh nghiệp">
          <TableHeader>
            <TableRow>
              <TableHead className="min-w-44">Khách hàng</TableHead>
              <TableHead className="min-w-32">Trạng thái</TableHead>
              <TableHead numeric className="min-w-36">
                Doanh thu
              </TableHead>
              <TableHead className="min-w-48">
                Ngày tạo đơn hàng gần nhất của khách hàng doanh nghiệp
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {CUSTOMERS.map((row) => (
              <TableRow key={row.id} data-state={row.selected ? 'selected' : undefined}>
                <TableCell className="font-medium">{row.name}</TableCell>
                <TableCell>
                  <Badge variant={row.status.variant}>{row.status.label}</Badge>
                </TableCell>
                <TableCell numeric>{currencyFormat.format(row.revenue)}</TableCell>
                <TableCell className="tabular-nums whitespace-nowrap">
                  {dateFormat.format(row.lastOrder)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      <section aria-labelledby="table-loading" className="space-y-3">
        <h2 id="table-loading" className="text-lg font-semibold text-text">
          Đang tải
        </h2>
        <div aria-busy="true">
          <span className="sr-only">Đang tải</span>
          <Table label="Bảng khách hàng đang tải">
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-44">Khách hàng</TableHead>
                <TableHead className="min-w-32">Trạng thái</TableHead>
                <TableHead numeric className="min-w-36">
                  Doanh thu
                </TableHead>
                <TableHead className="min-w-36">Ngày tạo đơn</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[1, 2, 3].map((row) => (
                <TableRow key={row}>
                  <TableCell>
                    <Skeleton className="h-4 w-40" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-24 rounded-sm" />
                  </TableCell>
                  <TableCell numeric>
                    <Skeleton className="ml-auto h-4 w-28" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </section>

      <section aria-labelledby="table-empty" className="space-y-3">
        <h2 id="table-empty" className="text-lg font-semibold text-text">
          Trống
        </h2>
        <EmptyState
          icon={<Users aria-hidden="true" />}
          title="Chưa có khách hàng"
          description="Danh sách hiện chưa có bản ghi nào. Tạo khách hàng đầu tiên để bắt đầu quản lý."
          action={<Button variant="primary">Tạo khách hàng</Button>}
        />
      </section>

      <section aria-labelledby="table-error" className="space-y-3">
        <h2 id="table-error" className="text-lg font-semibold text-text">
          Lỗi
        </h2>
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-status-danger-surface px-4 py-4"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-status-danger" />
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-text">Không tải được danh sách khách hàng.</p>
              <p className="text-xs text-text-muted">
                Vui lòng kiểm tra kết nối mạng và thử tải lại.
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm">
            Thử lại
          </Button>
        </div>
      </section>
    </div>
  );
}
