'use client';

import { useMemo, useState } from 'react';
import { AlertCircle, ClipboardCheck, ShieldAlert } from 'lucide-react';
import { formatDate, formatVnd } from '@core/lib/format';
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
} from '@core/ui/table/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@core/ui/tabs/tabs';
import type { ViewStatus } from '../status';
import {
  DEPARTMENT_LABEL,
  evaluatePolicy,
  policySummary,
  type ApprovalRequest,
  type ApprovalStatus,
} from './approval-utils';

export interface ApprovalQueueProps {
  requests: ApprovalRequest[];
  status: ViewStatus;
  detailHref: (requestId: string) => string;
  overviewHref: string;
  onRetry?: () => void;
}

const SKELETON_ROWS = [1, 2, 3, 4, 5, 6];

const EMPTY_TAB_MESSAGE: Record<ApprovalStatus, string> = {
  pending: 'Không có đề nghị chờ duyệt',
  approved: 'Không có đề nghị đã duyệt',
  rejected: 'Không có đề nghị đã từ chối',
};

export function ApprovalQueue({
  requests,
  status,
  detailHref,
  overviewHref,
  onRetry,
}: ApprovalQueueProps) {
  const [activeTab, setActiveTab] = useState<ApprovalStatus>('pending');

  const counts = useMemo(() => {
    const result: Record<ApprovalStatus, number> = { pending: 0, approved: 0, rejected: 0 };
    for (const req of requests) {
      result[req.status] += 1;
    }
    return result;
  }, [requests]);

  const pendingTotal = useMemo(
    () =>
      requests
        .filter((req) => req.status === 'pending')
        .reduce((sum, req) => sum + req.amount, 0),
    [requests],
  );

  const visibleRequests = useMemo(
    () =>
      requests
        .filter((req) => req.status === activeTab)
        .sort((a, b) => a.submittedAt.localeCompare(b.submittedAt)),
    [requests, activeTab],
  );

  if (status === 'loading') {
    return (
      <div aria-busy="true" className="space-y-4">
        <span className="sr-only">Đang tải danh sách đề nghị…</span>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Skeleton className="h-control-md w-full max-w-72" />
          <Skeleton className="h-4 w-full max-w-56" />
        </div>
        <div className="overflow-x-auto rounded-lg border border-border bg-surface-raised p-4">
          <div className="space-y-3">
            {SKELETON_ROWS.map((row) => (
              <div key={row} className="grid grid-cols-3 gap-3 sm:grid-cols-6">
                <Skeleton className="h-5 w-full max-w-20" />
                <Skeleton className="h-5 w-full sm:col-span-2" />
                <Skeleton className="hidden h-5 w-full sm:block" />
                <Skeleton className="hidden h-5 w-full sm:block" />
                <Skeleton className="h-5 w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (status === 'empty') {
    return (
      <EmptyState
        icon={<ClipboardCheck aria-hidden="true" />}
        title="Không có đề nghị chờ duyệt"
        description="Đề nghị mới gửi tới bạn sẽ hiện ở đây."
        action={
          <Button variant="primary" onClick={() => onRetry?.()}>
            Tải lại
          </Button>
        }
      />
    );
  }

  if (status === 'error') {
    return (
      <EmptyState
        icon={<AlertCircle aria-hidden="true" />}
        title="Không tải được danh sách đề nghị."
        description="Không thể lấy danh sách đề nghị chi lúc này. Vui lòng thử lại."
        action={
          <Button variant="primary" onClick={() => onRetry?.()}>
            Thử lại
          </Button>
        }
      />
    );
  }

  if (status === 'forbidden') {
    return (
      <EmptyState
        icon={<ShieldAlert aria-hidden="true" />}
        title="Bạn không có quyền duyệt đề nghị chi"
        description="Liên hệ quản trị viên để được cấp quyền."
        action={
          <Button variant="secondary" asChild>
            <a href={overviewHref}>Về tổng quan</a>
          </Button>
        }
      />
    );
  }

  return (
    <Tabs
      value={activeTab}
      onValueChange={(next) => setActiveTab(next as ApprovalStatus)}
      className="min-w-0 gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList variant="segmented" aria-label="Lọc theo trạng thái">
          <TabsTrigger value="pending">Chờ duyệt ({counts.pending})</TabsTrigger>
          <TabsTrigger value="approved">Đã duyệt ({counts.approved})</TabsTrigger>
          <TabsTrigger value="rejected">Đã từ chối ({counts.rejected})</TabsTrigger>
        </TabsList>

        {activeTab === 'pending' && (
          <p className="text-sm text-text-muted tabular-nums">
            {counts.pending} đề nghị chờ duyệt · tổng{' '}
            <span className="font-medium text-text">{formatVnd(pendingTotal)}</span>
          </p>
        )}
      </div>

      <TabsContent value={activeTab} className="min-w-0">
        {visibleRequests.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface-raised p-8 text-center text-sm text-text-muted">
            {EMPTY_TAB_MESSAGE[activeTab]}
          </div>
        ) : (
          <Table label="Danh sách đề nghị chi">
            <caption className="sr-only">Danh sách đề nghị chi</caption>
            <TableHeader>
              <TableRow>
                <TableHead className="w-28">Mã</TableHead>
                <TableHead className="min-w-60">Nội dung</TableHead>
                <TableHead className="min-w-36">Người đề nghị</TableHead>
                <TableHead className="min-w-28">Bộ phận</TableHead>
                <TableHead className="min-w-28">Ngày gửi</TableHead>
                <TableHead className="min-w-44">Chính sách</TableHead>
                <TableHead numeric className="min-w-32">
                  Số tiền
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleRequests.map((req) => {
                const checks = evaluatePolicy(req);
                const allPassed = checks.every((c) => c.passed);
                return (
                  <TableRow key={req.id}>
                    <TableCell>
                      <a
                        href={detailHref(req.id)}
                        className="inline-flex min-h-control-sm items-center rounded-sm font-mono font-medium text-text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                      >
                        {req.id}
                      </a>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-text">{req.title}</div>
                    </TableCell>
                    <TableCell>{req.requester}</TableCell>
                    <TableCell>{DEPARTMENT_LABEL[req.department]}</TableCell>
                    <TableCell className="tabular-nums">{formatDate(req.submittedAt)}</TableCell>
                    <TableCell>
                      <Badge variant={allPassed ? 'success' : 'warning'}>
                        {policySummary(checks)}
                      </Badge>
                    </TableCell>
                    <TableCell numeric className="font-medium">
                      {formatVnd(req.amount)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </TabsContent>
    </Tabs>
  );
}
