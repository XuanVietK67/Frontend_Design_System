import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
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
import { Input } from '@core/ui/input/input';
import { toast } from '@core/ui/toast/toast';
import { DemoShell } from '../app-shell/demo-shell';
import { DEMO_RETRY_MS, demoHref, demoStatus, type DemoStatus } from '../demo';
import {
  SAMPLE_ORDERS,
  SAMPLE_OVERVIEW_METRICS,
  SAMPLE_REVENUE_SERIES,
} from './demo-data';
import { TransactionOverview } from './transaction-overview';
import type { Order } from './transaction-utils';

export const title = 'Đơn hàng';

interface CreateOrderErrors {
  customer?: string;
  amount?: string;
}

export default function TransactionOverviewDemo() {
  const [status, setStatus] = useState<DemoStatus>(() => demoStatus());
  const [orders, setOrders] = useState<Order[]>(() => SAMPLE_ORDERS);
  const [createOpen, setCreateOpen] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [errors, setErrors] = useState<CreateOrderErrors>({});

  const retryTimerRef = useRef<number | null>(null);
  const customerRef = useRef<HTMLInputElement | null>(null);
  const amountRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (retryTimerRef.current !== null) {
        window.clearTimeout(retryTimerRef.current);
      }
    };
  }, []);

  function handleRetry() {
    setStatus('loading');
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
    }
    retryTimerRef.current = window.setTimeout(() => {
      setStatus('ready');
      retryTimerRef.current = null;
    }, DEMO_RETRY_MS);
  }

  function openCreateDialog() {
    setCustomerName('');
    setAmountInput('');
    setErrors({});
    setCreateOpen(true);
  }

  function handleCreateSubmit(event: FormEvent) {
    event.preventDefault();
    const numericAmount = Number(amountInput.replace(/[^\d]/g, ''));
    const nextErrors: CreateOrderErrors = {
      customer: customerName.trim() ? undefined : 'Nhập tên khách hàng',
      amount: numericAmount > 0 ? undefined : 'Nhập số tiền lớn hơn 0',
    };
    setErrors(nextErrors);

    if (nextErrors.customer) {
      customerRef.current?.focus();
      return;
    }
    if (nextErrors.amount) {
      amountRef.current?.focus();
      return;
    }

    const nextCode = `DH-${10235 + orders.length - SAMPLE_ORDERS.length}`;
    const newOrder: Order = {
      id: nextCode,
      customer: customerName.trim(),
      recipient: 'Trần Minh Quân',
      phone: '0909123456',
      address: 'TP. Hồ Chí Minh',
      createdAt: '2026-12-14T10:45:00',
      status: 'pending',
      paymentMethod: 'Chuyển khoản',
      total: numericAmount,
    };

    setOrders((prev) => [newOrder, ...prev]);
    setStatus('ready');
    setCreateOpen(false);
    toast.success(`Đã tạo đơn hàng ${nextCode}`);
  }

  return (
    <DemoShell
      activeNavId="transaction"
      breadcrumbs={[{ label: 'Đơn hàng' }]}
      title="Đơn hàng"
      subtitle={<span className="text-sm text-text-muted">30 ngày qua</span>}
      actions={
        <Button variant="primary" onClick={openCreateDialog}>
          <Plus aria-hidden="true" className="size-4" />
          Tạo đơn hàng
        </Button>
      }
    >
      <TransactionOverview
        metrics={SAMPLE_OVERVIEW_METRICS}
        revenueSeries={SAMPLE_REVENUE_SERIES}
        orders={orders}
        status={status}
        detailHref={(orderId) =>
          `${demoHref('patterns/transaction-detail')}&id=${encodeURIComponent(orderId)}`
        }
        overviewHref={demoHref('patterns/app-shell')}
        onRetry={handleRetry}
        onCreate={openCreateDialog}
      />

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tạo đơn hàng mới</DialogTitle>
            <DialogDescription>
              Nhập khách hàng và giá trị dự kiến để khởi tạo đơn hàng mới.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} noValidate className="space-y-4">
            <Field label="Khách hàng" required error={errors.customer}>
              {(controlProps) => (
                <Input
                  {...controlProps}
                  ref={customerRef}
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                />
              )}
            </Field>

            <Field
              label="Số tiền (VND)"
              required
              hint="Nhập số nguyên dương, ví dụ 15000000."
              error={errors.amount}
            >
              {(controlProps) => (
                <Input
                  {...controlProps}
                  ref={amountRef}
                  inputMode="numeric"
                  value={amountInput}
                  onChange={(event) => setAmountInput(event.target.value)}
                />
              )}
            </Field>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Hủy</Button>
              </DialogClose>
              <Button type="submit" variant="primary">
                Tạo đơn hàng
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DemoShell>
  );
}
