import { useEffect, useRef, useState } from 'react';
import { toast } from '@core/ui/toast/toast';
import { DemoShell } from '../app-shell/demo-shell';
import { DEMO_RETRY_MS, demoHref, demoStatus, type DemoStatus } from '../demo';
import {
  DEMO_TODAY,
  SAMPLE_CONVERSATIONS,
  SAMPLE_CUSTOMERS,
  STAFF_MEMBERS,
} from './demo-data';
import { Inbox, type ComposerMode } from './inbox';
import type { Conversation, ConversationStatus } from './inbox-utils';

export const title = 'Hộp thư';

export default function InboxDemo() {
  const [status, setStatus] = useState<DemoStatus>(() => demoStatus());
  const [conversations, setConversations] = useState<Conversation[]>(() => SAMPLE_CONVERSATIONS);

  const retryTimerRef = useRef<number | null>(null);
  const nextMessageRef = useRef(1);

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

  function handleMarkRead(conversationId: string) {
    setConversations((prev) =>
      prev.map((item) => (item.id === conversationId ? { ...item, unread: false } : item)),
    );
  }

  function handleAssign(conversationId: string, assignee: string | null) {
    setConversations((prev) =>
      prev.map((item) => (item.id === conversationId ? { ...item, assignee } : item)),
    );
  }

  function handleChangeStatus(conversationId: string, nextStatus: ConversationStatus) {
    setConversations((prev) =>
      prev.map((item) => (item.id === conversationId ? { ...item, status: nextStatus } : item)),
    );
  }

  function handleSendMessage(conversationId: string, mode: ComposerMode, body: string) {
    const seq = nextMessageRef.current++;
    const minute = String(25 + (seq % 30)).padStart(2, '0');
    const sentAt = `2026-12-14T10:${minute}:00`;
    setConversations((prev) =>
      prev.map((item) =>
        item.id === conversationId
          ? {
              ...item,
              unread: false,
              updatedAt: sentAt,
              messages: [
                ...item.messages,
                {
                  id: `TN-NEW-${seq}`,
                  kind: mode === 'reply' ? 'agent' : 'note',
                  author: 'Bạn',
                  body,
                  sentAt,
                },
              ],
            }
          : item,
      ),
    );
  }

  return (
    <DemoShell
      activeNavId="inbox"
      breadcrumbs={[{ label: 'Hộp thư' }]}
      title="Hộp thư"
    >
      <Inbox
        conversations={conversations}
        customers={SAMPLE_CUSTOMERS}
        staffMembers={STAFF_MEMBERS}
        today={DEMO_TODAY}
        status={status}
        overviewHref={demoHref('patterns/app-shell')}
        customerHref={() => demoHref('patterns/record-detail')}
        onMarkRead={handleMarkRead}
        onAssign={handleAssign}
        onChangeStatus={handleChangeStatus}
        onSendMessage={handleSendMessage}
        onConnectChannel={() => toast.info('Mở thiết lập kết nối kênh hội thoại')}
        onRetry={handleRetry}
      />
    </DemoShell>
  );
}
