'use client';

import { useMemo, useRef, useState, type FormEvent } from 'react';
import { ArrowRight, Check, CheckCircle2, Paperclip, X, XCircle } from 'lucide-react';
import { formatDate, formatDateTime, formatVnd } from '@core/lib/format';
import { Badge } from '@core/ui/badge/badge';
import { Button } from '@core/ui/button/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@core/ui/dialog/dialog';
import { Field } from '@core/ui/field/field';
import { Textarea } from '@core/ui/textarea/textarea';
import { toast } from '@core/ui/toast/toast';
import {
  ACTION_LABEL,
  ACTION_VARIANT,
  DEPARTMENT_LABEL,
  STATUS_LABEL,
  STATUS_VARIANT,
  evaluatePolicy,
  requiresReason,
  type ApprovalDecision,
  type ApprovalRequest,
} from './approval-utils';

export interface ApprovalDetailProps {
  request: ApprovalRequest;
  nextPendingHref?: string | null;
  onDecide?: (decision: ApprovalDecision, reason?: string) => void;
  onFocusHeading?: () => void;
}

export function ApprovalDetail({
  request,
  nextPendingHref,
  onDecide,
  onFocusHeading,
}: ApprovalDetailProps) {
  const [decisionMode, setDecisionMode] = useState<ApprovalDecision | null>(null);
  const [reasonDraft, setReasonDraft] = useState('');
  const [reasonError, setReasonError] = useState<string | undefined>(undefined);

  const returnFocusRef = useRef<HTMLElement | null>(null);
  const justDecidedRef = useRef(false);
  const reasonInputRef = useRef<HTMLTextAreaElement | null>(null);
  const fallbackTitleRef = useRef<HTMLParagraphElement | null>(null);

  const checks = useMemo(() => evaluatePolicy(request), [request]);
  const failedChecks = useMemo(() => checks.filter((c) => !c.passed), [checks]);

  const needsReason = decisionMode ? requiresReason(decisionMode, checks) : false;

  const reasonLabel =
    decisionMode === 'reject'
      ? 'Lý do từ chối'
      : needsReason
        ? 'Lý do duyệt ngoài chính sách'
        : 'Ghi chú (không bắt buộc)';

  const emptyReasonMessage =
    decisionMode === 'reject' ? 'Nhập lý do từ chối' : 'Nhập lý do duyệt ngoài chính sách';

  function openDecisionDialog(mode: ApprovalDecision, triggerEl: HTMLElement) {
    returnFocusRef.current = triggerEl;
    justDecidedRef.current = false;
    setReasonDraft('');
    setReasonError(undefined);
    setDecisionMode(mode);
  }

  function focusAfterDecision() {
    if (onFocusHeading) {
      onFocusHeading();
      return;
    }
    fallbackTitleRef.current?.focus();
  }

  function handleSubmitDecision(event: FormEvent) {
    event.preventDefault();
    if (!decisionMode) return;

    const trimmed = reasonDraft.trim();
    if (needsReason && !trimmed) {
      setReasonError(emptyReasonMessage);
      reasonInputRef.current?.focus();
      return;
    }

    const mode = decisionMode;
    justDecidedRef.current = true;
    onDecide?.(mode, trimmed || undefined);
    setDecisionMode(null);
    setReasonDraft('');
    setReasonError(undefined);
    toast.success(
      mode === 'approve' ? `Đã duyệt ${request.id}` : `Đã từ chối ${request.id}`,
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="min-w-0 space-y-1.5">
          <p
            ref={fallbackTitleRef}
            tabIndex={-1}
            className="rounded-sm text-base font-medium text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            {request.title}
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge variant={STATUS_VARIANT[request.status]}>
              {STATUS_LABEL[request.status]}
            </Badge>
            <span className="text-lg font-semibold tabular-nums text-text">
              {formatVnd(request.amount)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {request.status === 'pending' ? (
            <>
              <Button
                variant="secondary"
                onClick={(e) => openDecisionDialog('reject', e.currentTarget)}
              >
                <X aria-hidden="true" className="size-4" />
                Từ chối
              </Button>
              <Button
                variant="primary"
                onClick={(e) => openDecisionDialog('approve', e.currentTarget)}
              >
                <Check aria-hidden="true" className="size-4" />
                Duyệt
              </Button>
            </>
          ) : (
            nextPendingHref && (
              <Button variant="secondary" asChild>
                <a href={nextPendingHref}>
                  Đề nghị chờ duyệt tiếp theo
                  <ArrowRight aria-hidden="true" className="size-4" />
                </a>
              </Button>
            )
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <section
            aria-labelledby="approval-policy-heading"
            className="rounded-lg border border-border bg-surface-raised p-4"
          >
            <h2
              id="approval-policy-heading"
              className="mb-3 text-base font-semibold text-text"
            >
              Điều kiện chính sách
            </h2>
            <ul className="divide-y divide-border">
              {checks.map((check) => (
                <li
                  key={check.id}
                  className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-start gap-2.5">
                    {check.passed ? (
                      <CheckCircle2
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-status-success"
                      />
                    ) : (
                      <XCircle
                        aria-hidden="true"
                        className="mt-0.5 size-4 shrink-0 text-status-danger"
                      />
                    )}
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-sm font-medium text-text">{check.label}</p>
                      <p className="text-xs text-text-muted tabular-nums">{check.detail}</p>
                    </div>
                  </div>
                  <Badge variant={check.passed ? 'success' : 'danger'}>
                    {check.passed ? 'Đạt' : 'Không đạt'}
                  </Badge>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-labelledby="approval-info-heading"
            className="rounded-lg border border-border bg-surface-raised p-4"
          >
            <h2 id="approval-info-heading" className="mb-3 text-base font-semibold text-text">
              Thông tin đề nghị
            </h2>
            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-text-muted">Người đề nghị</dt>
                <dd className="mt-0.5 font-medium text-text">{request.requester}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Bộ phận</dt>
                <dd className="mt-0.5 text-text">{DEPARTMENT_LABEL[request.department]}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Hạng mục</dt>
                <dd className="mt-0.5 text-text">{request.category}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Ngày chi</dt>
                <dd className="mt-0.5 tabular-nums text-text">
                  {formatDate(request.spentOn)}
                </dd>
              </div>
              <div>
                <dt className="text-text-muted">Ngày gửi</dt>
                <dd className="mt-0.5 tabular-nums text-text">
                  {formatDateTime(request.submittedAt)}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-text-muted">Mô tả</dt>
                <dd className="mt-0.5 text-text">{request.description}</dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="approval-attachments-heading"
            className="rounded-lg border border-border bg-surface-raised p-4"
          >
            <h2
              id="approval-attachments-heading"
              className="mb-3 text-base font-semibold text-text"
            >
              Chứng từ
            </h2>
            {request.attachments.length === 0 ? (
              <p className="text-sm text-text-muted">Chưa có chứng từ</p>
            ) : (
              <ul className="divide-y divide-border text-sm">
                {request.attachments.map((file) => (
                  <li
                    key={file}
                    className="flex items-center gap-2 py-2 first:pt-0 last:pb-0 text-text"
                  >
                    <Paperclip aria-hidden="true" className="size-4 shrink-0 text-text-muted" />
                    <span className="truncate font-mono text-xs">{file}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="min-w-0">
          <section
            aria-labelledby="approval-history-heading"
            className="rounded-lg border border-border bg-surface-raised p-4"
          >
            <h2
              id="approval-history-heading"
              className="mb-3 text-base font-semibold text-text"
            >
              Lịch sử
            </h2>
            <ol className="divide-y divide-border">
              {request.history.map((entry) => (
                <li key={entry.id} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant={ACTION_VARIANT[entry.action]}>
                      {ACTION_LABEL[entry.action]}
                    </Badge>
                    <time
                      dateTime={entry.at}
                      className="text-xs tabular-nums text-text-muted"
                    >
                      {formatDateTime(entry.at)}
                    </time>
                  </div>
                  <p className="text-xs font-medium text-text">{entry.actor}</p>
                  {entry.reason && <p className="text-sm text-text-muted">{entry.reason}</p>}
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>

      <Dialog
        open={decisionMode !== null}
        onOpenChange={(open) => {
          if (!open) setDecisionMode(null);
        }}
      >
        <DialogContent
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (justDecidedRef.current) {
              justDecidedRef.current = false;
              focusAfterDecision();
              return;
            }
            const target = returnFocusRef.current;
            returnFocusRef.current = null;
            if (target && document.contains(target)) {
              target.focus();
            }
          }}
        >
          {decisionMode && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {decisionMode === 'approve'
                    ? `Duyệt đề nghị ${request.id}?`
                    : `Từ chối đề nghị ${request.id}?`}
                </DialogTitle>
                <DialogDescription>
                  {decisionMode === 'reject'
                    ? 'Lý do sẽ ghi vào lịch sử xử lý và gửi cho người đề nghị.'
                    : needsReason
                      ? 'Đề nghị này chưa đạt đủ điều kiện chính sách. Ghi rõ lý do duyệt ngoài chính sách.'
                      : `Xác nhận duyệt đề nghị chi ${formatVnd(request.amount)} của ${request.requester}.`}
                </DialogDescription>
              </DialogHeader>

              {decisionMode === 'approve' && failedChecks.length > 0 && (
                <div className="rounded-md border border-border bg-status-warning-surface p-3 text-sm text-text">
                  <p className="font-medium">Điều kiện chưa đạt:</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-5 text-xs">
                    {failedChecks.map((check) => (
                      <li key={check.id}>
                        {check.label} ({check.detail})
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <form onSubmit={handleSubmitDecision} noValidate className="space-y-4">
                <Field label={reasonLabel} required={needsReason} error={reasonError}>
                  {(controlProps) => (
                    <Textarea
                      {...controlProps}
                      ref={reasonInputRef}
                      rows={3}
                      value={reasonDraft}
                      onChange={(e) => {
                        const next = e.target.value;
                        setReasonDraft(next);
                        if (reasonError && next.trim()) {
                          setReasonError(undefined);
                        }
                      }}
                      onBlur={() => {
                        if (needsReason && !reasonDraft.trim()) {
                          setReasonError(emptyReasonMessage);
                        }
                      }}
                    />
                  )}
                </Field>

                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Hủy</Button>
                  </DialogClose>
                  <Button
                    type="submit"
                    variant={decisionMode === 'reject' ? 'danger' : 'primary'}
                  >
                    {decisionMode === 'reject' ? 'Từ chối đề nghị' : 'Duyệt đề nghị'}
                  </Button>
                </DialogFooter>
              </form>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
