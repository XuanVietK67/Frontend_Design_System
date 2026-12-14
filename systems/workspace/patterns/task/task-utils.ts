import { compareVi } from '@core/lib/vi';

export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done';
export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low';
export type TaskGroupBy = 'status' | 'priority' | 'assignee' | 'none';
export type TaskSortBy = 'due' | 'priority' | 'created';

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string | null;
  due: string | null;
  createdAt: string;
  description?: string;
}

export interface TaskFilter {
  statuses: TaskStatus[];
  priorities: TaskPriority[];
}

export interface TaskGroup {
  key: string;
  label: string;
  tasks: Task[];
}

export interface TaskActivity {
  id: string;
  actor: string;
  timestamp: string;
  summary: string;
}

export interface TaskComment {
  id: string;
  author: string;
  timestamp: string;
  content: string;
}

export const REFERENCE_DATE = '2026-12-14';

export const STATUS_ORDER: readonly TaskStatus[] = [
  'todo',
  'in_progress',
  'in_review',
  'done',
];

export const PRIORITY_ORDER: readonly TaskPriority[] = [
  'urgent',
  'high',
  'medium',
  'low',
];

export const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: 'Cần làm',
  in_progress: 'Đang làm',
  in_review: 'Đang xem xét',
  done: 'Hoàn thành',
};

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  urgent: 'Khẩn cấp',
  high: 'Cao',
  medium: 'Trung bình',
  low: 'Thấp',
};

export const STATUS_VARIANT: Record<
  TaskStatus,
  'neutral' | 'info' | 'warning' | 'success'
> = {
  todo: 'neutral',
  in_progress: 'info',
  in_review: 'warning',
  done: 'success',
};

export const PRIORITY_VARIANT: Record<
  TaskPriority,
  'danger' | 'warning' | 'info' | 'neutral'
> = {
  urgent: 'danger',
  high: 'warning',
  medium: 'info',
  low: 'neutral',
};

const PRIORITY_RANK: Record<TaskPriority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

/** Kiểm tra công việc đã quá hạn so với ngày tham chiếu cố định hay chưa. */
export function isTaskOverdue(
  task: Pick<Task, 'due' | 'status'>,
  referenceDate: string = REFERENCE_DATE,
): boolean {
  if (!task.due || task.status === 'done') return false;
  return task.due < referenceDate;
}

/** Lọc công việc theo trạng thái và độ ưu tiên (mảng rỗng là không lọc). */
export function filterTasks(tasks: readonly Task[], filter: TaskFilter): Task[] {
  const statusSet = filter.statuses.length > 0 ? new Set(filter.statuses) : null;
  const prioritySet = filter.priorities.length > 0 ? new Set(filter.priorities) : null;

  return tasks.filter((task) => {
    if (statusSet && !statusSet.has(task.status)) return false;
    if (prioritySet && !prioritySet.has(task.priority)) return false;
    return true;
  });
}

/** Nhóm công việc theo trạng thái, độ ưu tiên, người phụ trách hoặc không nhóm. */
export function groupTasks(tasks: readonly Task[], by: TaskGroupBy): TaskGroup[] {
  if (by === 'none') {
    return [{ key: 'all', label: 'Tất cả công việc', tasks: [...tasks] }];
  }

  if (by === 'status') {
    return STATUS_ORDER.map((status) => ({
      key: status,
      label: STATUS_LABEL[status],
      tasks: tasks.filter((task) => task.status === status),
    }));
  }

  if (by === 'priority') {
    return PRIORITY_ORDER.map((priority) => ({
      key: priority,
      label: PRIORITY_LABEL[priority],
      tasks: tasks.filter((task) => task.priority === priority),
    }));
  }

  const byName = new Map<string, Task[]>();
  const unassigned: Task[] = [];

  for (const task of tasks) {
    if (task.assignee) {
      const bucket = byName.get(task.assignee);
      if (bucket) bucket.push(task);
      else byName.set(task.assignee, [task]);
    } else {
      unassigned.push(task);
    }
  }

  const groups: TaskGroup[] = Array.from(byName.keys())
    .sort(compareVi)
    .map((name) => ({
      key: name,
      label: name,
      tasks: byName.get(name) ?? [],
    }));

  if (unassigned.length > 0) {
    groups.push({
      key: 'unassigned',
      label: 'Chưa giao',
      tasks: unassigned,
    });
  }

  return groups;
}

function compareDue(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a < b ? -1 : 1;
}

/** Sắp xếp công việc theo hạn chót, độ ưu tiên hoặc ngày tạo; trả về mảng mới. */
export function sortTasks(tasks: readonly Task[], by: TaskSortBy): Task[] {
  return [...tasks].sort((a, b) => {
    if (by === 'due') {
      return compareDue(a.due, b.due);
    }
    if (by === 'priority') {
      const diff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      return diff !== 0 ? diff : compareDue(a.due, b.due);
    }
    if (a.createdAt === b.createdAt) return 0;
    return a.createdAt < b.createdAt ? 1 : -1;
  });
}
