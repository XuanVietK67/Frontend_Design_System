import { Copy, Download, Search, Trash2 } from 'lucide-react';
import { Button } from '@core/ui/button/button';
import { IconButton } from '@core/ui/icon-button/icon-button';
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip';

export const title = 'Chú giải nổi';

export default function TooltipDemo() {
  return (
    <div className="space-y-8">
      <section aria-labelledby="tooltip-default" className="space-y-3">
        <h2 id="tooltip-default" className="text-lg font-semibold text-text">
          Biến thể
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton variant="outline" aria-label="Sao chép liên kết">
                <Copy aria-hidden="true" />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent>Sao chép liên kết</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton variant="outline" aria-label="Mở bảng lệnh nhanh">
                <Search aria-hidden="true" />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent shortcut="Ctrl+K">Mở bảng lệnh</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton variant="outline" aria-label="Tải xuống báo cáo">
                <Download aria-hidden="true" />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent shortcut="Ctrl+S">Tải xuống báo cáo</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton variant="danger" aria-label="Xóa mục đã chọn">
                <Trash2 aria-hidden="true" />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent>Xóa mục đã chọn</TooltipContent>
          </Tooltip>
        </div>
      </section>

      <section aria-labelledby="tooltip-positions" className="space-y-3">
        <h2 id="tooltip-positions" className="text-lg font-semibold text-text">
          Vị trí hiển thị
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline">Phía trên</Button>
            </TooltipTrigger>
            <TooltipContent side="top">Hiển thị phía trên nút</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline">Bên phải</Button>
            </TooltipTrigger>
            <TooltipContent side="right">Hiển thị bên phải nút</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline">Phía dưới</Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Hiển thị phía dưới nút</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline">Bên trái</Button>
            </TooltipTrigger>
            <TooltipContent side="left">Hiển thị bên trái nút</TooltipContent>
          </Tooltip>
        </div>
      </section>
    </div>
  );
}
