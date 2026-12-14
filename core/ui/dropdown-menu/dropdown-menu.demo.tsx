import { useState } from 'react';
import { ChevronDown, Copy, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@core/ui/button/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from './dropdown-menu';

export const title = 'Trình đơn thả xuống';

export default function DropdownMenuDemo() {
  const [lastAction, setLastAction] = useState<string | null>(null);
  const [showStatus, setShowStatus] = useState(true);
  const [showRevenue, setShowRevenue] = useState(true);
  const [showNotes, setShowNotes] = useState(false);

  return (
    <div className="space-y-8">
      <section aria-labelledby="dropdown-variants" className="space-y-3">
        <h2 id="dropdown-variants" className="text-lg font-semibold text-text">
          Biến thể
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                Thao tác
                <ChevronDown aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Hành động bản ghi</DropdownMenuLabel>
              <DropdownMenuItem onSelect={() => setLastAction('Sửa')}>
                <Pencil aria-hidden="true" />
                <span>Sửa</span>
                <DropdownMenuShortcut>E</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setLastAction('Nhân bản')}>
                <Copy aria-hidden="true" />
                <span>Nhân bản</span>
                <DropdownMenuShortcut>D</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="danger" onSelect={() => setLastAction('Xóa')}>
                <Trash2 aria-hidden="true" />
                <span>Xóa</span>
                <DropdownMenuShortcut>Del</DropdownMenuShortcut>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                Hiển thị cột
                <ChevronDown aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>Cột trên bảng</DropdownMenuLabel>
              <DropdownMenuCheckboxItem checked={showStatus} onCheckedChange={setShowStatus}>
                Trạng thái
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={showRevenue} onCheckedChange={setShowRevenue}>
                Doanh thu
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem checked={showNotes} onCheckedChange={setShowNotes}>
                Ghi chú nội bộ
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled>Xuất định dạng nâng cao</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {lastAction && (
          <p className="text-sm text-text-muted">Thao tác vừa chọn: {lastAction}</p>
        )}
      </section>
    </div>
  );
}
