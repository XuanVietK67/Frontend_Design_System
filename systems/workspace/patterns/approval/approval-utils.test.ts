import { describe, expect, it } from 'vitest';
import { formatVnd } from '@core/lib/format';
import {
  ACTION_LABEL,
  DEPARTMENT_LABEL,
  DEPARTMENT_LIMIT,
  STATUS_LABEL,
  evaluatePolicy,
  nextPendingId,
  policySummary,
  requiresReason,
  type ApprovalRequest,
} from './approval-utils';

const req = (over: Partial<ApprovalRequest> = {}) =>
  ({
    id: 'DN-1',
    title: 'Đề nghị mẫu',
    requester: 'Nguyễn Văn An',
    department: 'sales',
    category: 'Đi lại',
    description: '',
    amount: 1_000_000,
    spentOn: '2026-12-01',
    submittedAt: '2026-12-05T09:00:00',
    attachments: ['hoa-don.pdf'],
    status: 'pending',
    history: [],
    ...over,
  }) as ApprovalRequest;

describe('evaluatePolicy', () => {
  it('3 check theo thứ tự limit, receipt, timely, kèm nhãn', () => {
    const checks = evaluatePolicy(req());
    expect(checks.map((c) => c.id)).toEqual(['limit', 'receipt', 'timely']);
    expect(checks.map((c) => c.label)).toEqual([
      'Trong hạn mức bộ phận',
      'Có chứng từ đính kèm',
      'Gửi trong 30 ngày kể từ ngày chi',
    ]);
    expect(checks.every((c) => c.passed)).toBe(true);
  });

  it('limit: bằng hạn mức là đạt, vượt 1 đồng là không đạt; detail nêu bộ phận và hạn mức', () => {
    const at = evaluatePolicy(req({ department: 'sales', amount: DEPARTMENT_LIMIT.sales }))[0];
    expect(at.passed).toBe(true);
    const over = evaluatePolicy(req({ department: 'sales', amount: DEPARTMENT_LIMIT.sales + 1 }))[0];
    expect(over.passed).toBe(false);
    expect(over.detail).toBe(`Hạn mức ${DEPARTMENT_LABEL.sales}: ${formatVnd(DEPARTMENT_LIMIT.sales)}`);
  });

  it('receipt: có tệp → đạt "<n> tệp"; không có → "Chưa có chứng từ"', () => {
    const ok = evaluatePolicy(req({ attachments: ['a.pdf', 'b.pdf'] }))[1];
    expect(ok.passed).toBe(true);
    expect(ok.detail).toBe('2 tệp');
    const none = evaluatePolicy(req({ attachments: [] }))[1];
    expect(none.passed).toBe(false);
    expect(none.detail).toBe('Chưa có chứng từ');
  });

  it('timely: đúng 30 ngày đạt, 31 ngày không đạt', () => {
    const d30 = evaluatePolicy(req({ spentOn: '2026-11-14', submittedAt: '2026-12-14T09:00:00' }))[2];
    expect(d30.passed).toBe(true);
    expect(d30.detail).toBe('Gửi sau 30 ngày');
    const d31 = evaluatePolicy(req({ spentOn: '2026-11-13', submittedAt: '2026-12-14T09:00:00' }))[2];
    expect(d31.passed).toBe(false);
    expect(d31.detail).toBe('Gửi sau 31 ngày');
  });
});

describe('requiresReason', () => {
  const pass = evaluatePolicy(req());
  const fail = evaluatePolicy(req({ attachments: [] }));

  it('reject luôn cần lý do', () => {
    expect(requiresReason('reject', pass)).toBe(true);
    expect(requiresReason('reject', fail)).toBe(true);
  });

  it('approve cần lý do chỉ khi có check không đạt', () => {
    expect(requiresReason('approve', pass)).toBe(false);
    expect(requiresReason('approve', fail)).toBe(true);
  });
});

describe('policySummary', () => {
  it('đạt cả 3', () => {
    expect(policySummary(evaluatePolicy(req()))).toBe('Đạt chính sách');
  });

  it('không đạt k điều kiện', () => {
    expect(policySummary(evaluatePolicy(req({ attachments: [] })))).toBe('Không đạt 1 điều kiện');
    expect(policySummary(evaluatePolicy(req({ attachments: [], amount: 99_000_000 })))).toBe('Không đạt 2 điều kiện');
  });
});

describe('nextPendingId', () => {
  const list = [
    req({ id: 'A', status: 'pending' }),
    req({ id: 'B', status: 'approved' }),
    req({ id: 'C', status: 'pending' }),
    req({ id: 'D', status: 'rejected' }),
    req({ id: 'E', status: 'pending' }),
  ];

  it('đề nghị chờ duyệt kế tiếp theo thứ tự danh sách, bỏ qua đã xử lý', () => {
    expect(nextPendingId(list, 'A')).toBe('C');
    expect(nextPendingId(list, 'C')).toBe('E');
  });

  it('vòng về đầu', () => {
    expect(nextPendingId(list, 'E')).toBe('A');
  });

  it('chỉ còn chính nó → null', () => {
    expect(nextPendingId([req({ id: 'A' }), req({ id: 'B', status: 'approved' })], 'A')).toBeNull();
    expect(nextPendingId([], 'A')).toBeNull();
  });
});

describe('nhãn hằng', () => {
  it('DEPARTMENT_LABEL, DEPARTMENT_LIMIT, STATUS_LABEL, ACTION_LABEL', () => {
    expect(DEPARTMENT_LABEL).toEqual({ sales: 'Kinh doanh', marketing: 'Tiếp thị', ops: 'Vận hành', tech: 'Kỹ thuật' });
    expect(DEPARTMENT_LIMIT).toEqual({ sales: 20_000_000, marketing: 30_000_000, ops: 15_000_000, tech: 25_000_000 });
    expect(STATUS_LABEL).toEqual({ pending: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Đã từ chối' });
    expect(ACTION_LABEL).toEqual({ submitted: 'Gửi đề nghị', approved: 'Đã duyệt', rejected: 'Đã từ chối' });
  });
});
