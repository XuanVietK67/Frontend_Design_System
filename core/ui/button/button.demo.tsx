import { Download, Plus, Trash2 } from 'lucide-react';
import { Button } from './button';

export const title = 'Nút bấm';

export default function ButtonDemo() {
  return (
    <div className="space-y-8">
      <section aria-labelledby="btn-variants" className="space-y-3">
        <h2 id="btn-variants" className="text-lg font-semibold text-text">
          Biến thể
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="primary">Lưu thay đổi</Button>
          <Button variant="secondary">Hủy bỏ</Button>
          <Button variant="outline">
            <Download aria-hidden="true" />
            Xuất tệp
          </Button>
          <Button variant="ghost">
            <Plus aria-hidden="true" />
            Thêm mục
          </Button>
          <Button variant="danger">
            <Trash2 aria-hidden="true" />
            Xóa đơn hàng
          </Button>
        </div>
      </section>

      <section aria-labelledby="btn-sizes" className="space-y-3">
        <h2 id="btn-sizes" className="text-lg font-semibold text-text">
          Kích thước
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="sm" variant="outline">
            Cỡ nhỏ
          </Button>
          <Button size="md" variant="outline">
            Cỡ mặc định
          </Button>
          <Button size="lg" variant="outline">
            Cỡ lớn
          </Button>
        </div>
      </section>

      <section aria-labelledby="btn-states" className="space-y-3">
        <h2 id="btn-states" className="text-lg font-semibold text-text">
          Trạng thái
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline">Mặc định</Button>
          <Button variant="outline" disabled>
            Vô hiệu
          </Button>
          <Button variant="secondary" loading>
            Đang xử lý
          </Button>
        </div>
        <div className="max-w-xs pt-2">
          <Button variant="outline">Xuất báo cáo doanh thu theo chi nhánh quý này</Button>
        </div>
      </section>
    </div>
  );
}
