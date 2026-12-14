import { useState } from 'react';
import { DemoShell } from '../app-shell/demo-shell';
import { demoHref } from '../demo';
import {
  SAMPLE_TASKS,
  SAMPLE_TASK_ACTIVITIES,
  SAMPLE_TASK_COMMENTS,
} from './demo-data';
import { TaskDetail } from './task-detail';
import {
  PRIORITY_LABEL,
  STATUS_LABEL,
  type Task,
  type TaskActivity,
  type TaskComment,
  type TaskPriority,
  type TaskStatus,
} from './task-utils';

export const title = 'Chi tiết công việc';

function resolveInitialTask(): Task {
  if (typeof window !== 'undefined') {
    const id = new URLSearchParams(window.location.search).get('id');
    const found = SAMPLE_TASKS.find((item) => item.id === id);
    if (found) return found;
  }
  return SAMPLE_TASKS[0];
}

export default function TaskDetailDemo() {
  const [task, setTask] = useState<Task>(() => resolveInitialTask());
  const [activities, setActivities] = useState<TaskActivity[]>(
    () => SAMPLE_TASK_ACTIVITIES,
  );
  const [comments, setComments] = useState<TaskComment[]>(() => SAMPLE_TASK_COMMENTS);

  function handleChangeStatus(nextStatus: TaskStatus) {
    setTask((prev) => ({ ...prev, status: nextStatus }));
    setActivities((prev) => [
      {
        id: `act-${prev.length + 1}`,
        actor: 'Bạn',
        timestamp: '2026-12-14T10:25:00',
        summary: `Đã đổi trạng thái sang ${STATUS_LABEL[nextStatus]}.`,
      },
      ...prev,
    ]);
  }

  function handleChangePriority(nextPriority: TaskPriority) {
    setTask((prev) => ({ ...prev, priority: nextPriority }));
    setActivities((prev) => [
      {
        id: `act-${prev.length + 1}`,
        actor: 'Bạn',
        timestamp: '2026-12-14T10:26:00',
        summary: `Đã đổi độ ưu tiên sang ${PRIORITY_LABEL[nextPriority]}.`,
      },
      ...prev,
    ]);
  }

  function handleAddComment(content: string) {
    setComments((prev) => [
      {
        id: `cmt-${prev.length + 1}`,
        author: 'Bạn',
        timestamp: '2026-12-14T10:30:00',
        content,
      },
      ...prev,
    ]);
  }

  return (
    <DemoShell
      activeNavId="task"
      breadcrumbs={[
        { label: 'Công việc', href: demoHref('patterns/task-list') },
        { label: task.id },
      ]}
      title={task.title}
    >
      <TaskDetail
        task={task}
        activities={activities}
        comments={comments}
        onChangeStatus={handleChangeStatus}
        onChangePriority={handleChangePriority}
        onAddComment={handleAddComment}
      />
    </DemoShell>
  );
}
