import { useState } from 'react';
import { Avatar } from '@core/ui/avatar/avatar';
import { Badge } from '@core/ui/badge/badge';
import { Button } from '@core/ui/button/button';
import { Skeleton } from './skeleton';

export const title = 'Khung chờ tải';

export default function SkeletonDemo() {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="max-w-lg space-y-8">
      <section aria-labelledby="skeleton-layout" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="skeleton-layout" className="text-lg font-semibold text-text">
            Trạng thái
          </h2>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setLoaded((prev) => !prev)}
          >
            {loaded ? 'Hiện khung chờ tải' : 'Mô phỏng đã tải xong'}
          </Button>
        </div>

        <div
          aria-busy={!loaded}
          className="divide-y divide-border rounded-md border border-border bg-surface-raised"
        >
          {!loaded && <span className="sr-only">Đang tải</span>}

          {[
            { name: 'Nguyễn Văn An', role: 'Quản lý khách hàng', status: 'Đang hoạt động' },
            { name: 'Đặng Thu Hà', role: 'Chuyên viên vận hành', status: 'Đang hoạt động' },
            { name: 'Trần Minh Khôi', role: 'Kế toán đối soát', status: 'Chờ kích hoạt' },
          ].map((item) => (
            <div key={item.name} className="flex min-h-14 items-center justify-between gap-3 px-4 py-3">
              {loaded ? (
                <>
                  <div className="flex items-center gap-3">
                    <Avatar name={item.name} size="sm" />
                    <div>
                      <p className="text-sm font-medium text-text">{item.name}</p>
                      <p className="text-xs text-text-muted">{item.role}</p>
                    </div>
                  </div>
                  <Badge variant={item.status === 'Đang hoạt động' ? 'success' : 'warning'}>
                    {item.status}
                  </Badge>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <Skeleton className="size-7 rounded-full" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-3.5 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                  <Skeleton className="h-5 w-20 rounded-sm" />
                </>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
