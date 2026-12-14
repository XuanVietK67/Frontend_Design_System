import { useMemo, useRef, useState } from 'react';
import { DemoShell } from '../app-shell/demo-shell';
import { demoHref, demoParam } from '../demo';
import { ApprovalDetail } from './approval-detail';
import {
  nextPendingId,
  type ApprovalDecision,
  type ApprovalRequest,
} from './approval-utils';
import { SAMPLE_APPROVAL_REQUESTS } from './demo-data';

export const title = 'Chi tiết phê duyệt';

function resolveInitialId(): string {
  const id = demoParam('id');
  if (id && SAMPLE_APPROVAL_REQUESTS.some((item) => item.id === id)) {
    return id;
  }
  return 'DN-2031';
}

export default function ApprovalDetailDemo() {
  const [requests, setRequests] = useState<ApprovalRequest[]>(
    () => SAMPLE_APPROVAL_REQUESTS,
  );
  const [currentId] = useState<string>(() => resolveInitialId());
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  const currentRequest = useMemo(
    () => requests.find((item) => item.id === currentId) ?? requests[0],
    [requests, currentId],
  );

  const nextId = useMemo(
    () => nextPendingId(requests, currentRequest.id),
    [requests, currentRequest.id],
  );

  function handleDecide(decision: ApprovalDecision, reason?: string) {
    const nextStatus = decision === 'approve' ? 'approved' : 'rejected';
    setRequests((prev) =>
      prev.map((item) => {
        if (item.id !== currentRequest.id) return item;
        return {
          ...item,
          status: nextStatus,
          history: [
            {
              id: `h-${item.id}-${item.history.length + 1}`,
              action: nextStatus,
              actor: 'Bạn',
              at: '2026-12-14T11:15:00',
              reason,
            },
            ...item.history,
          ],
        };
      }),
    );
  }

  return (
    <DemoShell
      activeNavId="approval"
      breadcrumbs={[
        { label: 'Phê duyệt', href: demoHref('patterns/approval-queue') },
        { label: currentRequest.id },
      ]}
      title={`Đề nghị chi ${currentRequest.id}`}
      headingRef={headingRef}
    >
      <ApprovalDetail
        request={currentRequest}
        nextPendingHref={
          nextId ? demoHref('patterns/approval-detail', undefined, { id: nextId }) : null
        }
        onDecide={handleDecide}
        onFocusHeading={() => headingRef.current?.focus()}
      />
    </DemoShell>
  );
}
