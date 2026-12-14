'use client';

import { useMemo, useRef, useState, type FormEvent } from 'react';
import { Printer, RotateCcw } from 'lucide-react';
import { formatDateTime, formatNumber, formatVnd } from '@core/lib/format';
import { Badge } from '@core/ui/badge/badge';
import { Button } from '@core/ui/button/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@core/ui/dialog/alert-dialog';
import { Field } from '@core/ui/field/field';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@core/ui/table/table';
import { Textarea } from '@core/ui/textarea/textarea';
import { toast } from '@core/ui/toast/toast';
import {
  ORDER_STATUS_LABEL,
  ORDER_STATUS_VARIANT,
  type Order,
  type OrderItem,
  type OrderNote,
  type OrderStatusEvent,
} from './transaction-utils';

export interface TransactionDetailProps {
  order: Order;
  items: OrderItem[];
  timeline: OrderStatusEvent[];
  notes: OrderNote[];
  onRefund?: (orderId: string) => void;
  onAddNote?: (content: string) => void;
}

const VAT_RATE = 0.1;

export function TransactionDetail({
  order,
  items,
  timeline,
  notes,
  onRefund,
  onAddNote,
}: TransactionDetailProps) {
  const [noteDraft, setNoteDraft] = useState('');
  const [noteError, setNoteError] = useState<string | undefined>(undefined);

  const cancelRefundRef = useRef<HTMLButtonElement | null>(null);
  const noteInputRef = useRef<HTMLTextAreaElement | null>(null);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
    [items],
  );
  const vat = Math.round(subtotal * VAT_RATE);
  const grandTotal = subtotal + vat;
  const refundAmount = formatVnd(order.total);
  const canRefund = order.status !== 'refunded' && order.status !== 'cancelled';

  function handleConfirmRefund() {
    onRefund?.(order.id);
    toast.success(`Đã hoàn tiền ${refundAmount} cho đơn ${order.id}`);
  }

  function handleNoteSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = noteDraft.trim();
    if (!trimmed) {
      setNoteError('Nhập nội dung ghi chú');
      noteInputRef.current?.focus();
      return;
    }
    onAddNote?.(trimmed);
    setNoteDraft('');
    setNoteError(undefined);
    toast.success('Đã thêm ghi chú');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <Badge variant={ORDER_STATUS_VARIANT[order.status]}>
            {ORDER_STATUS_LABEL[order.status]}
          </Badge>
          <p className="text-sm text-text-muted tabular-nums">
            Tổng giá trị:{' '}
            <span className="font-semibold text-text">{formatVnd(order.total)}</span> · Tạo
            lúc {formatDateTime(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => toast.info(`Đang chuẩn bị bản in hóa đơn ${order.id}`)}
          >
            <Printer aria-hidden="true" className="size-4" />
            In hóa đơn
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="danger" disabled={!canRefund}>
                <RotateCcw aria-hidden="true" className="size-4" />
                Hoàn tiền
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent
              onOpenAutoFocus={(event) => {
                event.preventDefault();
                cancelRefundRef.current?.focus();
              }}
            >
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Hoàn tiền {refundAmount} cho đơn {order.id}?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  Hành động này không thể hoàn tác. Khoản tiền {refundAmount} sẽ được ghi
                  nhận hoàn trả cho {order.customer} và đơn hàng chuyển sang trạng thái Đã
                  hoàn tiền.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel ref={cancelRefundRef}>Hủy</AlertDialogCancel>
                <AlertDialogAction variant="danger" onClick={handleConfirmRefund}>
                  Hoàn tiền {refundAmount}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <section
            aria-labelledby="order-items-heading"
            className="space-y-4 rounded-lg border border-border bg-surface-raised p-4"
          >
            <h2 id="order-items-heading" className="text-base font-semibold text-text">
              Sản phẩm
            </h2>

            <Table label="Sản phẩm trong đơn hàng" aria-label="Sản phẩm trong đơn hàng">
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-52">Sản phẩm</TableHead>
                  <TableHead numeric className="w-20">
                    SL
                  </TableHead>
                  <TableHead numeric className="min-w-28">
                    Đơn giá
                  </TableHead>
                  <TableHead numeric className="min-w-32">
                    Thành tiền
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="font-medium text-text">{item.name}</div>
                      <div className="font-mono text-xs text-text-muted">{item.sku}</div>
                    </TableCell>
                    <TableCell numeric>{formatNumber(item.quantity)}</TableCell>
                    <TableCell numeric>{formatVnd(item.unitPrice)}</TableCell>
                    <TableCell numeric>
                      {formatVnd(item.quantity * item.unitPrice)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <dl className="ml-auto max-w-xs space-y-2 border-t border-border pt-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-text-muted">Tạm tính</dt>
                <dd className="tabular-nums text-text">{formatVnd(subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-text-muted">VAT (10%)</dt>
                <dd className="tabular-nums text-text">{formatVnd(vat)}</dd>
              </div>
              <div className="flex justify-between gap-4 border-t border-border pt-2 font-semibold">
                <dt className="text-text">Tổng cộng</dt>
                <dd className="tabular-nums text-text">{formatVnd(grandTotal)}</dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="order-notes-heading"
            className="space-y-4 rounded-lg border border-border bg-surface-raised p-4"
          >
            <h2 id="order-notes-heading" className="text-base font-semibold text-text">
              Ghi chú
            </h2>

            <form onSubmit={handleNoteSubmit} noValidate className="space-y-3">
              <Field label="Ghi chú mới" error={noteError}>
                {(controlProps) => (
                  <Textarea
                    {...controlProps}
                    ref={noteInputRef}
                    rows={3}
                    placeholder="Ghi lại trao đổi với khách hàng hoặc lưu ý giao nhận…"
                    value={noteDraft}
                    onChange={(event) => {
                      setNoteDraft(event.target.value);
                      if (noteError && event.target.value.trim()) {
                        setNoteError(undefined);
                      }
                    }}
                    onBlur={() => {
                      if (noteError && noteDraft.trim()) {
                        setNoteError(undefined);
                      }
                    }}
                  />
                )}
              </Field>
              <div className="flex justify-end">
                <Button type="submit" variant="primary">
                  Thêm ghi chú
                </Button>
              </div>
            </form>

            {notes.length > 0 && (
              <ul className="divide-y divide-border border-t border-border pt-3">
                {notes.map((note) => (
                  <li key={note.id} className="space-y-1 py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
                      <span className="font-medium text-text">{note.author}</span>
                      <time dateTime={note.timestamp} className="tabular-nums">
                        {formatDateTime(note.timestamp)}
                      </time>
                    </div>
                    <p className="text-sm text-text">{note.content}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section
            aria-labelledby="order-info-heading"
            className="rounded-lg border border-border bg-surface-raised p-4"
          >
            <h2 id="order-info-heading" className="mb-3 text-base font-semibold text-text">
              Thông tin đơn hàng
            </h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-text-muted">Khách hàng</dt>
                <dd className="mt-0.5 font-medium text-text">{order.customer}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Người nhận</dt>
                <dd className="mt-0.5 text-text">{order.recipient}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Số điện thoại</dt>
                <dd className="mt-0.5 font-mono text-text">{order.phone}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Thanh toán</dt>
                <dd className="mt-0.5 text-text">{order.paymentMethod}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Địa chỉ giao hàng</dt>
                <dd className="mt-0.5 text-text">{order.address}</dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="order-timeline-heading"
            className="rounded-lg border border-border bg-surface-raised p-4"
          >
            <h2
              id="order-timeline-heading"
              className="mb-3 text-base font-semibold text-text"
            >
              Lịch sử trạng thái
            </h2>
            <ol className="divide-y divide-border">
              {timeline.map((event) => (
                <li key={event.id} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant={ORDER_STATUS_VARIANT[event.status]}>
                      {ORDER_STATUS_LABEL[event.status]}
                    </Badge>
                    <time
                      dateTime={event.timestamp}
                      className="text-xs tabular-nums text-text-muted"
                    >
                      {formatDateTime(event.timestamp)}
                    </time>
                  </div>
                  <p className="text-xs font-medium text-text">{event.actor}</p>
                  {event.note && <p className="text-sm text-text-muted">{event.note}</p>}
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
