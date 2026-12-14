import { SearchX, Users } from 'lucide-react';
import { Button } from '@core/ui/button/button';
import { EmptyState } from './empty-state';

export const title = 'Trạng thái trống';

export default function EmptyStateDemo() {
  return (
    <div className="max-w-2xl space-y-8">
      <section aria-labelledby="empty-initial" className="space-y-3">
        <h2 id="empty-initial" className="text-lg font-semibold text-text">
          Chưa có dữ liệu
        </h2>
        <EmptyState
          icon={<Users aria-hidden="true" />}
          title="Chưa có khách hàng"
          description="Danh sách khách hàng đang trống. Tạo hồ sơ đầu tiên để bắt đầu theo dõi giao dịch."
          action={<Button variant="primary">Tạo khách hàng</Button>}
        />
      </section>

      <section aria-labelledby="empty-filter" className="space-y-3">
        <h2 id="empty-filter" className="text-lg font-semibold text-text">
          Không khớp bộ lọc
        </h2>
        <EmptyState
          icon={<SearchX aria-hidden="true" />}
          title="Không có kết quả phù hợp"
          description="Không tìm thấy bản ghi nào khớp điều kiện lọc hiện tại. Hãy thử điều chỉnh hoặc xóa bộ lọc."
          action={<Button variant="outline">Xóa bộ lọc</Button>}
        />
      </section>
    </div>
  );
}
