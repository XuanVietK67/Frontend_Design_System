import { useEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@core/ui/button/button';
import { DemoShell } from '../app-shell/demo-shell';
import { DEMO_RETRY_MS, demoHref, demoStatus, type DemoStatus } from '../demo';
import { Calendar } from './calendar';
import type { CalendarEvent } from './calendar-utils';
import { DEMO_TODAY, SAMPLE_CALENDARS, SAMPLE_EVENTS } from './demo-data';

export const title = 'Lịch';

export default function CalendarDemo() {
  const [status, setStatus] = useState<DemoStatus>(() => demoStatus());
  const [events, setEvents] = useState<CalendarEvent[]>(() => SAMPLE_EVENTS);
  const [createOpen, setCreateOpen] = useState(false);

  const retryTimerRef = useRef<number | null>(null);
  const nextIdRef = useRef(SAMPLE_EVENTS.length + 1);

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

  function handleCreateEvent(draft: Omit<CalendarEvent, 'id'>) {
    const id = `sk-new-${nextIdRef.current++}`;
    setEvents((prev) => [...prev, { id, ...draft }]);
    setStatus('ready');
  }

  function handleDeleteEvent(eventId: string) {
    setEvents((prev) => prev.filter((item) => item.id !== eventId));
  }

  return (
    <DemoShell
      activeNavId="calendar"
      breadcrumbs={[{ label: 'Lịch' }]}
      title="Lịch"
      actions={
        <Button variant="primary" onClick={() => setCreateOpen(true)}>
          <Plus aria-hidden="true" className="size-4" />
          Tạo sự kiện
        </Button>
      }
    >
      <Calendar
        calendars={SAMPLE_CALENDARS}
        events={events}
        today={DEMO_TODAY}
        status={status}
        overviewHref={demoHref('patterns/app-shell')}
        createOpen={createOpen}
        onCreateOpenChange={setCreateOpen}
        onCreateEvent={handleCreateEvent}
        onDeleteEvent={handleDeleteEvent}
        onRetry={handleRetry}
      />
    </DemoShell>
  );
}
