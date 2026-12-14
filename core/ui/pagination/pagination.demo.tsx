import { useState } from 'react';
import { Pagination } from './pagination';

export const title = 'Phân trang';

export default function PaginationDemo() {
  const [page, setPage] = useState(1);
  const pageCount = 10;

  return (
    <div className="space-y-8">
      <section aria-labelledby="pagination-states" className="space-y-4">
        <h2 id="pagination-states" className="text-lg font-semibold text-text">
          Trạng thái
        </h2>
        <p className="text-sm text-text-muted tabular-nums">
          Đang xem trang {page} trên tổng {pageCount} trang.
        </p>
        <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />
      </section>
    </div>
  );
}
