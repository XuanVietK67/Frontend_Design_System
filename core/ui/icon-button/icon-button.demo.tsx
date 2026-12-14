import { Copy, Plus, Trash2 } from 'lucide-react';
import { IconButton } from './icon-button';

export const title = 'Nút biểu tượng';

export default function IconButtonDemo() {
  return (
    <div className="space-y-8">
      <section aria-labelledby="icon-btn-variants" className="space-y-3">
        <h2 id="icon-btn-variants" className="text-lg font-semibold text-text">
          Biến thể
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <IconButton aria-label="Sao chép liên kết" variant="ghost">
            <Copy aria-hidden="true" />
          </IconButton>
          <IconButton aria-label="Thêm" variant="outline">
            <Plus aria-hidden="true" />
          </IconButton>
          <IconButton aria-label="Thêm mục phụ" variant="secondary">
            <Plus aria-hidden="true" />
          </IconButton>
          <IconButton aria-label="Xóa" variant="danger">
            <Trash2 aria-hidden="true" />
          </IconButton>
        </div>
      </section>

      <section aria-labelledby="icon-btn-sizes" className="space-y-3">
        <h2 id="icon-btn-sizes" className="text-lg font-semibold text-text">
          Kích thước
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <IconButton aria-label="Thêm cỡ nhỏ" size="sm" variant="outline">
            <Plus aria-hidden="true" />
          </IconButton>
          <IconButton aria-label="Thêm cỡ mặc định" size="md" variant="outline">
            <Plus aria-hidden="true" />
          </IconButton>
          <IconButton aria-label="Thêm cỡ lớn" size="lg" variant="outline">
            <Plus aria-hidden="true" />
          </IconButton>
        </div>
      </section>

      <section aria-labelledby="icon-btn-states" className="space-y-3">
        <h2 id="icon-btn-states" className="text-lg font-semibold text-text">
          Trạng thái
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <IconButton aria-label="Sao chép mặc định" variant="outline">
            <Copy aria-hidden="true" />
          </IconButton>
          <IconButton aria-label="Sao chép vô hiệu" variant="outline" disabled>
            <Copy aria-hidden="true" />
          </IconButton>
          <IconButton aria-label="Đang sao chép" variant="outline" loading>
            <span className="sr-only">Đang xử lý</span>
          </IconButton>
        </div>
      </section>
    </div>
  );
}
