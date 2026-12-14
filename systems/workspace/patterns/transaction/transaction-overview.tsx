'use client';

import { useMemo, useState } from 'react';
import { AlertCircle, Plus, ShieldAlert, ShoppingBag } from 'lucide-react';
import {
  formatDateTime,
  formatNumber,
  formatPercent,
  formatVnd,
} from '@core/lib/format';
import { Badge } from '@core/ui/badge/badge';
import { Button } from '@core/ui/button/button';
import { EmptyState } from '@core/ui/empty-state/empty-state';
import { Pagination } from '@core/ui/pagination/pagination';
import { Skeleton } from '@core/ui/skeleton/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@core/ui/table/table';
import type { ViewStatus } from '../status';
import { RevenueChart } from './revenue-chart';
import {
  ORDER_STATUS_LABEL,
  ORDER_STATUS_VARIANT,
  type Order,
  type OverviewMetrics,
  type RevenuePoint,
} from './transaction-utils';

export interface TransactionOverviewProps {
  metrics: OverviewMetrics;
  revenueSeries: RevenuePoint[];
  orders: Order[];
  status: ViewStatus;
  detailHref: (orderId: string) => string;
  overviewHref: string;
  onRetry?: () => void;
  onCreate?: () => void;
}

const PAGE_SIZE = 6;
const SKELETON_CARDS = [1, 2, 3, 4];
const SKELETON_ROWS = [1, 2, 3, 4, 5];

export function TransactionOverview({
  metrics,
  revenueSeries,
  orders,
  status,
  detailHref,
  overviewHref,
  onRetry,
  onCreate,
}: TransactionOverviewProps) {
  const [page, setPage] = useState(1);

  const pageCount = Math.max(1, Math.ceil(orders.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);

  const pagedOrders = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return orders.slice(start, start + PAGE_SIZE);
  }, [orders, safePage]);

  const startIndex = orders.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(safePage * PAGE_SIZE, orders.length);

  return (
    <div className="space-y-6">
      {status === 'loading' && (
        <div
          aria-busy="true"
          className="space-y-6"
        >
          <span className="sr-only">Đang tải số liệu đơn hàng</span>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SKELETON_CARDS.map((idx) => (
              <div
                key={idx}
                className="space-y-2 rounded-lg border border-border bg-surface-raised p-4"
              >
                <Skeleton className="h-4 w-28" />
                <div className="flex items-baseline justify-between gap-2">
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-5 w-14" />
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-3 rounded-lg border border-border bg-surface-raised p-4">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-64 w-full" />
          </div>

          <div className="overflow-hidden rounded-md border border-border bg-surface-raised">
            <div className="flex items-center gap-4 border-b border-border bg-surface-muted px-4 py-2.5">
              <Skeleton className="h-3.5 w-20" />
              <Skeleton className="h-3.5 w-40" />
              <Skeleton className="hidden h-3.5 w-28 sm:block" />
              <Skeleton className="ml-auto h-3.5 w-24" />
            </div>
            <div className="divide-y divide-border">
              {SKELETON_ROWS.map((idx) => (
                <div key={idx} className="flex h-row items-center gap-4 px-4">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="hidden h-5 w-24 sm:block" />
                  <Skeleton className="ml-auto h-4 w-24" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {(status === 'empty' || (status === 'ready' && orders.length === 0)) && (
        <EmptyState
          icon={<ShoppingBag aria-hidden="true" />}
          title="Chưa có đơn hàng"
          description="Chưa phát sinh đơn hàng nào trong kỳ theo dõi. Hãy tạo đơn hàng đầu tiên để bắt đầu ghi nhận doanh thu."
          action={
            <Button variant="secondary" onClick={onCreate}>
              <Plus aria-hidden="true" className="size-4" />
              Tạo đơn hàng
            </Button>
          }
        />
      )}

      {status === 'error' && (
        <EmptyState
          icon={<AlertCircle aria-hidden="true" />}
          title="Không tải được số liệu đơn hàng."
          description="Hệ thống tạm thời không lấy được doanh thu và danh sách đơn hàng. Hãy thử tải lại."
          action={
            <Button variant="secondary" onClick={onRetry}>
              Thử lại
            </Button>
          }
        />
      )}

      {status === 'forbidden' && (
        <EmptyState
          icon={<ShieldAlert aria-hidden="true" />}
          title="Bạn không có quyền xem đơn hàng"
          description="Liên hệ quản trị viên để được cấp quyền."
          action={
            <Button variant="outline" asChild>
              <a href={overviewHref}>Về tổng quan</a>
            </Button>
          }
        />
      )}

      {status === 'ready' && orders.length > 0 && (
        <>
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border border-border bg-surface-raised p-4">
              <dt className="text-sm text-text-muted">Doanh thu</dt>
              <dd className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xl font-semibold tabular-nums text-text">
                  {formatVnd(metrics.revenue)}
                </span>
                <Badge variant={metrics.revenueDelta >= 0 ? 'success' : 'danger'}>
                  <span className="tabular-nums">
                    {formatPercent(metrics.revenueDelta, { signed: true })}
                  </span>
                  <span className="sr-only"> so với 30 ngày trước</span>
                </Badge>
              </dd>
            </div>

            <div className="rounded-lg border border-border bg-surface-raised p-4">
              <dt className="text-sm text-text-muted">Số đơn hàng</dt>
              <dd className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xl font-semibold tabular-nums text-text">
                  {formatNumber(metrics.orderCount)}
                </span>
                <Badge variant={metrics.orderCountDelta >= 0 ? 'success' : 'danger'}>
                  <span className="tabular-nums">
                    {formatPercent(metrics.orderCountDelta, { signed: true })}
                  </span>
                  <span className="sr-only"> so với 30 ngày trước</span>
                </Badge>
              </dd>
            </div>

            <div className="rounded-lg border border-border bg-surface-raised p-4">
              <dt className="text-sm text-text-muted">Giá trị trung bình</dt>
              <dd className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xl font-semibold tabular-nums text-text">
                  {formatVnd(metrics.avgOrderValue)}
                </span>
                <Badge variant={metrics.avgOrderValueDelta >= 0 ? 'success' : 'danger'}>
                  <span className="tabular-nums">
                    {formatPercent(metrics.avgOrderValueDelta, { signed: true })}
                  </span>
                  <span className="sr-only"> so với 30 ngày trước</span>
                </Badge>
              </dd>
            </div>

            <div className="rounded-lg border border-border bg-surface-raised p-4">
              <dt className="text-sm text-text-muted">Tỷ lệ hoàn tiền</dt>
              <dd className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-xl font-semibold tabular-nums text-text">
                  {formatPercent(metrics.refundRate)}
                </span>
                <Badge variant={metrics.refundRateDelta <= 0 ? 'success' : 'warning'}>
                  <span className="tabular-nums">
                    {formatPercent(metrics.refundRateDelta, { signed: true })}
                  </span>
                  <span className="sr-only"> so với 30 ngày trước</span>
                </Badge>
              </dd>
            </div>
          </dl>

          <RevenueChart data={revenueSeries} />

          <section aria-labelledby="recent-orders-heading" className="space-y-3">
            <h2 id="recent-orders-heading" className="text-base font-semibold text-text">
              Đơn hàng gần đây
            </h2>

            <Table label="Đơn hàng gần đây" aria-label="Đơn hàng gần đây">
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-28">Mã đơn</TableHead>
                  <TableHead className="min-w-52">Khách hàng</TableHead>
                  <TableHead className="min-w-36">Thời gian</TableHead>
                  <TableHead className="min-w-32">Trạng thái</TableHead>
                  <TableHead className="min-w-32">Thanh toán</TableHead>
                  <TableHead numeric className="min-w-32">
                    Số tiền
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pagedOrders.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="whitespace-nowrap">
                      <a
                        href={detailHref(order.id)}
                        className="rounded-sm font-mono font-medium text-text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                      >
                        {order.id}
                      </a>
                    </TableCell>
                    <TableCell className="font-medium">{order.customer}</TableCell>
                    <TableCell className="tabular-nums whitespace-nowrap text-text-muted">
                      {formatDateTime(order.createdAt)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={ORDER_STATUS_VARIANT[order.status]}>
                        {ORDER_STATUS_LABEL[order.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{order.paymentMethod}</TableCell>
                    <TableCell numeric>{formatVnd(order.total)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-text-muted tabular-nums">
                Hiển thị {startIndex}–{endIndex} trong tổng {formatNumber(orders.length)} đơn
                hàng
              </p>
              <Pagination
                page={safePage}
                pageCount={pageCount}
                onPageChange={setPage}
              />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
