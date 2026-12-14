import { formatVnd } from '@core/lib/format';

export type ApprovalDepartment = 'sales' | 'marketing' | 'ops' | 'tech';

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export type HistoryAction = 'submitted' | 'approved' | 'rejected';

export type ApprovalDecision = 'approve' | 'reject';

export type PolicyCheckId = 'limit' | 'receipt' | 'timely';

export interface HistoryEntry {
  id: string;
  action: HistoryAction;
  actor: string;
  at: string;
  reason?: string;
}

export interface ApprovalRequest {
  id: string;
  title: string;
  requester: string;
  department: ApprovalDepartment;
  category: string;
  description: string;
  amount: number;
  spentOn: string;
  submittedAt: string;
  attachments: string[];
  status: ApprovalStatus;
  history: HistoryEntry[];
}

export interface PolicyCheck {
  id: PolicyCheckId;
  label: string;
  passed: boolean;
  detail: string;
}

export const DEPARTMENT_LABEL: Record<ApprovalDepartment, string> = {
  sales: 'Kinh doanh',
  marketing: 'Tiếp thị',
  ops: 'Vận hành',
  tech: 'Kỹ thuật',
};

export const DEPARTMENT_LIMIT: Record<ApprovalDepartment, number> = {
  sales: 20_000_000,
  marketing: 30_000_000,
  ops: 15_000_000,
  tech: 25_000_000,
};

export const STATUS_LABEL: Record<ApprovalStatus, string> = {
  pending: 'Chờ duyệt',
  approved: 'Đã duyệt',
  rejected: 'Đã từ chối',
};

export const STATUS_VARIANT: Record<ApprovalStatus, 'warning' | 'success' | 'danger'> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
};

export const ACTION_LABEL: Record<HistoryAction, string> = {
  submitted: 'Gửi đề nghị',
  approved: 'Đã duyệt',
  rejected: 'Đã từ chối',
};

export const ACTION_VARIANT: Record<HistoryAction, 'info' | 'success' | 'danger'> = {
  submitted: 'info',
  approved: 'success',
  rejected: 'danger',
};

const MS_PER_DAY = 86_400_000;
const DATE_PREFIX_RE = /^(\d{4})-(\d{2})-(\d{2})/;

function toUtcDay(dateStr: string): number {
  const match = DATE_PREFIX_RE.exec(dateStr);
  if (match) {
    return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  const d = new Date(dateStr);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Đánh giá 3 điều kiện chính sách theo thứ tự: hạn mức, chứng từ, thời hạn gửi. */
export function evaluatePolicy(req: ApprovalRequest): PolicyCheck[] {
  const limit = DEPARTMENT_LIMIT[req.department];
  const withinLimit = req.amount <= limit;

  const hasReceipt = req.attachments.length > 0;

  const daysDiff = Math.max(
    0,
    Math.round((toUtcDay(req.submittedAt) - toUtcDay(req.spentOn)) / MS_PER_DAY),
  );
  const timely = daysDiff <= 30;

  return [
    {
      id: 'limit',
      label: 'Trong hạn mức bộ phận',
      passed: withinLimit,
      detail: `Hạn mức ${DEPARTMENT_LABEL[req.department]}: ${formatVnd(limit)}`,
    },
    {
      id: 'receipt',
      label: 'Có chứng từ đính kèm',
      passed: hasReceipt,
      detail: hasReceipt ? `${req.attachments.length} tệp` : 'Chưa có chứng từ',
    },
    {
      id: 'timely',
      label: 'Gửi trong 30 ngày kể từ ngày chi',
      passed: timely,
      detail: `Gửi sau ${daysDiff} ngày`,
    },
  ];
}

/** Từ chối luôn cần lý do; duyệt cần lý do khi có ít nhất 1 điều kiện không đạt. */
export function requiresReason(
  decision: ApprovalDecision,
  checks: readonly PolicyCheck[],
): boolean {
  if (decision === 'reject') return true;
  return checks.some((check) => !check.passed);
}

/** Tóm tắt kết quả kiểm tra chính sách. */
export function policySummary(checks: readonly PolicyCheck[]): string {
  const failed = checks.filter((check) => !check.passed).length;
  return failed === 0 ? 'Đạt chính sách' : `Không đạt ${failed} điều kiện`;
}

/** Tìm mã đề nghị đang chờ duyệt kế tiếp trong danh sách (vòng về đầu, bỏ `currentId`). */
export function nextPendingId(
  list: readonly ApprovalRequest[],
  currentId: string,
): string | null {
  if (list.length === 0) return null;
  const currentIdx = list.findIndex((item) => item.id === currentId);
  const start = currentIdx === -1 ? 0 : currentIdx + 1;

  for (let offset = 0; offset < list.length; offset++) {
    const candidate = list[(start + offset) % list.length];
    if (candidate.status === 'pending' && candidate.id !== currentId) {
      return candidate.id;
    }
  }
  return null;
}
