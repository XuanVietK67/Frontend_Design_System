import { useEffect, useRef, useState } from 'react';
import { DemoShell } from '../app-shell/demo-shell';
import { DEMO_RETRY_MS, demoHref, demoStatus, type DemoStatus } from '../demo';
import { ApprovalQueue } from './approval-queue';
import { SAMPLE_APPROVAL_REQUESTS } from './demo-data';

export const title = 'Phê duyệt';

export default function ApprovalQueueDemo() {
  const [status, setStatus] = useState<DemoStatus>(() => demoStatus());
  const retryTimerRef = useRef<number | null>(null);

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

  return (
    <DemoShell
      activeNavId="approval"
      breadcrumbs={[{ label: 'Phê duyệt' }]}
      title="Phê duyệt"
    >
      <ApprovalQueue
        requests={SAMPLE_APPROVAL_REQUESTS}
        status={status}
        detailHref={(id) => demoHref('patterns/approval-detail', undefined, { id })}
        overviewHref={demoHref('patterns/app-shell')}
        onRetry={handleRetry}
      />
    </DemoShell>
  );
}
