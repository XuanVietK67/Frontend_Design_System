'use client';

import { RecordList } from '../design-system/systems/workspace/patterns/record/record-list';
import type { Customer } from '../design-system/systems/workspace/patterns/record/record-utils';

const customers: Customer[] = [
  {
    id: 'kh-01',
    name: 'Công ty TNHH Minh Khôi',
    contact: 'Nguyễn Thị Lan Anh',
    email: 'lananh@example.vn',
    phone: '0914280512',
    status: 'active',
    owner: 'Phạm Quốc Huy',
    revenue: 184_500_000,
    createdAt: '2026-11-18',
    industry: 'Bán buôn',
    taxCode: '0318452109',
    address: '42 Nguyễn Đình Chiểu, Quận 1, TP. Hồ Chí Minh',
  },
];

export function Records() {
  return (
    <RecordList
      customers={customers}
      status="ready"
      detailHref={(id) => `/khach-hang/${id}`}
      overviewHref="/tong-quan"
    />
  );
}
