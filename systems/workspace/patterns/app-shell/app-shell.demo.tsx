import { ArrowRight, CheckSquare, Plus, ShoppingBag, Users } from 'lucide-react';
import { Button } from '@core/ui/button/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@core/ui/table/table';
import { toast } from '@core/ui/toast/toast';
import { demoHref } from '../demo';
import { DemoShell } from './demo-shell';

export const title = 'Khung ứng dụng';

const SHORTCUT_CARDS = [
  {
    id: 'record',
    label: 'Khách hàng',
    description: 'Bảng doanh nghiệp nhiều cột, sắp xếp, chọn hàng loạt, sửa tại chỗ và xem nhanh.',
    page: 'patterns/record-list',
    icon: Users,
  },
  {
    id: 'task',
    label: 'Công việc',
    description: 'Quản lý đầu việc theo danh sách và bảng cột, bộ lọc đa điều kiện và nhóm linh hoạt.',
    page: 'patterns/task-list',
    icon: CheckSquare,
  },
  {
    id: 'transaction',
    label: 'Đơn hàng',
    description: 'Theo dõi chỉ số doanh thu 30 ngày, biểu đồ, danh sách đơn và lịch sử xử lý.',
    page: 'patterns/transaction-overview',
    icon: ShoppingBag,
  },
];

const KEYBOARD_SHORTCUTS = [
  { keys: 'Ctrl + K / ⌘ + K', action: 'Mở hoặc đóng bảng lệnh từ bất kỳ vị trí nào trong khung ứng dụng' },
  { keys: '↑ / ↓', action: 'Chuyển tiêu điểm theo cùng cột giữa các dòng trong bảng dữ liệu' },
  { keys: 'Enter', action: 'Mở bảng xem nhanh bản ghi hoặc xác nhận lưu giá trị đang sửa tại chỗ' },
  { keys: 'Esc', action: 'Đóng hộp thoại, bảng lệnh, panel xem nhanh hoặc hủy thao tác đang sửa' },
];

export default function AppShellDemo() {
  return (
    <DemoShell
      activeNavId="app-shell"
      breadcrumbs={[{ label: 'Tổng quan' }]}
      title="Tổng quan"
      actions={
        <Button
          variant="primary"
          onClick={() => toast.info('Nhấn Ctrl+K hoặc ⌘K để mở bảng lệnh nhanh')}
        >
          <Plus aria-hidden="true" className="size-4" />
          Tạo mới
        </Button>
      }
    >
      <div className="space-y-6">
        <section aria-labelledby="shortcuts-heading" className="space-y-3">
          <div className="space-y-1">
            <h2 id="shortcuts-heading" className="text-base font-semibold text-text">
              Phân hệ chính
            </h2>
            <p className="text-sm text-text-muted">
              Chọn một đơn vị làm việc để mở màn hình mẫu đầy đủ trong cùng khung ứng dụng.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {SHORTCUT_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <a
                  key={card.id}
                  href={demoHref(card.page)}
                  className="group flex flex-col justify-between gap-3 rounded-lg border border-border bg-surface-raised p-4 transition-colors duration-(--ds-duration-fast) ease-standard hover:border-border-strong hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex size-8 items-center justify-center rounded-md border border-border bg-surface-muted text-text">
                        <Icon aria-hidden="true" className="size-4" />
                      </span>
                      <ArrowRight
                        aria-hidden="true"
                        className="size-4 text-text-muted transition-colors duration-(--ds-duration-fast) ease-standard group-hover:text-text"
                      />
                    </div>
                    <p className="text-sm font-semibold text-text">{card.label}</p>
                    <p className="text-sm text-text-muted">{card.description}</p>
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="keys-heading" className="space-y-3">
          <h2 id="keys-heading" className="text-base font-semibold text-text">
            Phím tắt thao tác nhanh
          </h2>
          <Table label="Bảng phím tắt hệ thống">
            <TableHeader>
              <TableRow>
                <TableHead className="w-48">Phím tắt</TableHead>
                <TableHead>Chức năng</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {KEYBOARD_SHORTCUTS.map((item) => (
                <TableRow key={item.keys}>
                  <TableCell>
                    <kbd className="rounded-sm border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-text">
                      {item.keys}
                    </kbd>
                  </TableCell>
                  <TableCell>{item.action}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      </div>
    </DemoShell>
  );
}
