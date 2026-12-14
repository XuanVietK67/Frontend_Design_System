import { useState } from 'react';
import { DemoShell } from '../app-shell/demo-shell';
import { demoHref } from '../demo';
import {
  SAMPLE_ORDERS,
  SAMPLE_ORDER_ITEMS,
  SAMPLE_ORDER_NOTES,
  SAMPLE_ORDER_TIMELINE,
} from './demo-data';
import { TransactionDetail } from './transaction-detail';
import type { Order, OrderNote, OrderStatusEvent } from './transaction-utils';

export const title = 'Chi tiết đơn hàng';

function resolveInitialOrder(): Order {
  if (typeof window !== 'undefined') {
    const id = new URLSearchParams(window.location.search).get('id');
    const found = SAMPLE_ORDERS.find((item) => item.id === id);
    if (found) return found;
  }
  return SAMPLE_ORDERS[0];
}

export default function TransactionDetailDemo() {
  const [order, setOrder] = useState<Order>(() => resolveInitialOrder());
  const [timeline, setTimeline] = useState<OrderStatusEvent[]>(
    () => SAMPLE_ORDER_TIMELINE,
  );
  const [notes, setNotes] = useState<OrderNote[]>(() => SAMPLE_ORDER_NOTES);

  function handleRefund() {
    setOrder((prev) => ({ ...prev, status: 'refunded' }));
    setTimeline((prev) => [
      {
        id: `ev-${prev.length + 1}`,
        status: 'refunded',
        timestamp: '2026-12-14T11:00:00',
        actor: 'Bạn',
        note: 'Hoàn tiền theo yêu cầu xác nhận từ bộ phận vận hành.',
      },
      ...prev,
    ]);
  }

  function handleAddNote(content: string) {
    setNotes((prev) => [
      {
        id: `note-${prev.length + 1}`,
        author: 'Bạn',
        timestamp: '2026-12-14T11:05:00',
        content,
      },
      ...prev,
    ]);
  }

  return (
    <DemoShell
      activeNavId="transaction"
      breadcrumbs={[
        { label: 'Đơn hàng', href: demoHref('patterns/transaction-overview') },
        { label: order.id },
      ]}
      title={`Đơn hàng ${order.id}`}
    >
      <TransactionDetail
        order={order}
        items={SAMPLE_ORDER_ITEMS}
        timeline={timeline}
        notes={notes}
        onRefund={handleRefund}
        onAddNote={handleAddNote}
      />
    </DemoShell>
  );
}
