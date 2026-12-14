import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@core/ui/select/select';
import { toast } from '@core/ui/toast/toast';
import { DemoShell } from '../app-shell/demo-shell';
import { DEMO_RETRY_MS, demoHref, demoStatus, type DemoStatus } from '../demo';
import { SAMPLE_TASKS } from './demo-data';
import { TaskList } from './task-list';
import {
  PRIORITY_LABEL,
  PRIORITY_ORDER,
  type Task,
  type TaskPriority,
  type TaskStatus,
} from './task-utils';

export const title = 'Công việc';

export default function TaskListDemo() {
  const prioritySelectId = useId();
  const [status, setStatus] = useState<DemoStatus>(() => demoStatus());
  const [tasks, setTasks] = useState<Task[]>(() => SAMPLE_TASKS);
  const [createOpen, setCreateOpen] = useState(false);

  const [taskTitle, setTaskTitle] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [titleError, setTitleError] = useState<string | undefined>(undefined);

  const retryTimerRef = useRef<number | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);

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

  function handleChangeStatus(taskId: string, nextStatus: TaskStatus) {
    setTasks((prev) =>
      prev.map((item) => (item.id === taskId ? { ...item, status: nextStatus } : item)),
    );
  }

  function openCreateDialog() {
    setTaskTitle('');
    setPriority('medium');
    setTitleError(undefined);
    setCreateOpen(true);
  }

  function handleCreateSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = taskTitle.trim();
    if (!trimmed) {
      setTitleError('Nhập tiêu đề công việc');
      titleInputRef.current?.focus();
      return;
    }

    const nextCode = `CV-${101 + tasks.length}`;
    const newTask: Task = {
      id: nextCode,
      title: trimmed,
      status: 'todo',
      priority,
      assignee: 'Trần Minh Quân',
      due: '2026-12-20',
      createdAt: '2026-12-14T10:00:00',
    };

    setTasks((prev) => [newTask, ...prev]);
    setStatus('ready');
    setCreateOpen(false);
    toast.success(`Đã tạo công việc ${nextCode}`);
  }

  return (
    <DemoShell
      activeNavId="task"
      breadcrumbs={[{ label: 'Công việc' }]}
      title="Công việc"
      actions={
        <Button variant="primary" onClick={openCreateDialog}>
          <Plus aria-hidden="true" className="size-4" />
          Tạo công việc
        </Button>
      }
      onCreateTask={openCreateDialog}
    >
      <TaskList
        tasks={tasks}
        status={status}
        detailHref={(taskId) =>
          `${demoHref('patterns/task-detail')}&id=${encodeURIComponent(taskId)}`
        }
        overviewHref={demoHref('patterns/app-shell')}
        onRetry={handleRetry}
        onCreate={openCreateDialog}
        onChangeStatus={handleChangeStatus}
      />

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tạo công việc mới</DialogTitle>
            <DialogDescription>
              Điền tiêu đề và độ ưu tiên để thêm đầu việc vào cột Cần làm.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} noValidate className="space-y-4">
            <Field label="Tiêu đề công việc" required error={titleError}>
              {(controlProps) => (
                <Input
                  {...controlProps}
                  ref={titleInputRef}
                  value={taskTitle}
                  onChange={(event) => {
                    setTaskTitle(event.target.value);
                    if (titleError && event.target.value.trim()) {
                      setTitleError(undefined);
                    }
                  }}
                />
              )}
            </Field>

            <div className="space-y-1.5">
              <label
                htmlFor={prioritySelectId}
                className="block text-sm font-medium text-text"
              >
                Độ ưu tiên
              </label>
              <Select
                value={priority}
                onValueChange={(next) => setPriority(next as TaskPriority)}
              >
                <SelectTrigger id={prioritySelectId} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITY_ORDER.map((item) => (
                    <SelectItem key={item} value={item}>
                      {PRIORITY_LABEL[item]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Hủy</Button>
              </DialogClose>
              <Button type="submit" variant="primary">
                Tạo công việc
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DemoShell>
  );
}
