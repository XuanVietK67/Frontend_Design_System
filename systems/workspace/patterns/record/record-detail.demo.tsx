import { useState } from 'react';
import { DemoShell } from '../app-shell/demo-shell';
import { demoHref } from '../demo';
import {
  SAMPLE_CUSTOMERS,
  SAMPLE_CUSTOMER_ACTIVITIES,
  SAMPLE_CUSTOMER_ORDERS,
} from './demo-data';
import { RecordDetail } from './record-detail';
import type { Customer } from './record-utils';

export const title = 'Chi tiết hồ sơ';

function resolveInitialCustomer(): Customer {
  if (typeof window !== 'undefined') {
    const id = new URLSearchParams(window.location.search).get('id');
    const found = SAMPLE_CUSTOMERS.find((item) => item.id === id);
    if (found) return found;
  }
  return SAMPLE_CUSTOMERS[0];
}

export default function RecordDetailDemo() {
  const [customer, setCustomer] = useState<Customer>(() => resolveInitialCustomer());

  return (
    <DemoShell
      activeNavId="record"
      breadcrumbs={[
        { label: 'Khách hàng', href: demoHref('patterns/record-list') },
        { label: customer.name },
      ]}
      title={customer.name}
    >
      <RecordDetail
        customer={customer}
        orders={SAMPLE_CUSTOMER_ORDERS}
        activities={SAMPLE_CUSTOMER_ACTIVITIES}
        onUpdate={(patch) => setCustomer((prev) => ({ ...prev, ...patch }))}
      />
    </DemoShell>
  );
}
