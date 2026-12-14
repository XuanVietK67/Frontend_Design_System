import { describe, expect, it } from 'vitest';
import {
  PRIORITY_LABEL,
  STATUS_LABEL,
  filterTasks,
  groupTasks,
  sortTasks,
  type Task,
} from './task-utils';

const t = (id: string, over: Partial<Task> = {}): Task => ({
  id,
  title: `Công việc ${id}`,
  status: 'todo',
  priority: 'medium',
  assignee: null,
  due: null,
  createdAt: '2026-12-01T08:00:00',
  ...over,
});

const TASKS: Task[] = [
  t('CV-1', { status: 'todo', priority: 'low', assignee: 'Trần Bình', due: '2026-12-20', createdAt: '2026-12-02T08:00:00' }),
  t('CV-2', { status: 'in_progress', priority: 'urgent', assignee: 'Ánh Nguyệt', due: '2026-12-15', createdAt: '2026-12-05T08:00:00' }),
  t('CV-3', { status: 'done', priority: 'high', assignee: null, due: null, createdAt: '2026-12-03T08:00:00' }),
  t('CV-4', { status: 'done', priority: 'urgent', assignee: 'Đặng Hà', due: '2026-12-10', createdAt: '2026-12-09T08:00:00' }),
  t('CV-5', { status: 'todo', priority: 'urgent', assignee: 'Trần Bình', due: '2026-12-12', createdAt: '2026-12-04T08:00:00' }),
];

const ids = (list: Task[]) => list.map((x) => x.id);

describe('nhãn', () => {
  it('STATUS_LABEL', () => {
    expect(STATUS_LABEL).toEqual({
      todo: 'Cần làm',
      in_progress: 'Đang làm',
      in_review: 'Đang xem xét',
      done: 'Hoàn thành',
    });
  });

  it('PRIORITY_LABEL', () => {
    expect(PRIORITY_LABEL).toEqual({
      urgent: 'Khẩn cấp',
      high: 'Cao',
      medium: 'Trung bình',
      low: 'Thấp',
    });
  });
});

describe('filterTasks', () => {
  it('mảng rỗng = không lọc', () => {
    expect(ids(filterTasks(TASKS, { statuses: [], priorities: [] }))).toEqual(ids(TASKS));
  });

  it('lọc theo trạng thái', () => {
    expect(ids(filterTasks(TASKS, { statuses: ['done'], priorities: [] }))).toEqual(['CV-3', 'CV-4']);
    expect(ids(filterTasks(TASKS, { statuses: ['todo', 'in_progress'], priorities: [] }))).toEqual([
      'CV-1',
      'CV-2',
      'CV-5',
    ]);
  });

  it('lọc trạng thái và ưu tiên cùng lúc (giao của hai điều kiện)', () => {
    expect(ids(filterTasks(TASKS, { statuses: ['todo'], priorities: ['urgent'] }))).toEqual(['CV-5']);
  });

  it('không đổi mảng vào', () => {
    const before = ids(TASKS);
    filterTasks(TASKS, { statuses: ['done'], priorities: [] });
    expect(ids(TASKS)).toEqual(before);
  });
});

describe('groupTasks', () => {
  it('status: đủ 4 nhóm theo thứ tự nhãn, kể cả nhóm rỗng', () => {
    const groups = groupTasks(TASKS, 'status');
    expect(groups.map((g) => g.label)).toEqual(['Cần làm', 'Đang làm', 'Đang xem xét', 'Hoàn thành']);
    expect(groups.map((g) => ids(g.tasks))).toEqual([['CV-1', 'CV-5'], ['CV-2'], [], ['CV-3', 'CV-4']]);
  });

  it('priority: đủ 4 nhóm khẩn cấp → thấp, kể cả nhóm rỗng', () => {
    const groups = groupTasks(TASKS, 'priority');
    expect(groups.map((g) => g.label)).toEqual(['Khẩn cấp', 'Cao', 'Trung bình', 'Thấp']);
    expect(groups.map((g) => g.tasks.length)).toEqual([3, 1, 0, 1]);
  });

  it('status và priority: mỗi nhóm có key riêng', () => {
    for (const by of ['status', 'priority'] as const) {
      const keys = groupTasks(TASKS, by).map((g) => g.key);
      expect(new Set(keys).size).toBe(4);
    }
  });

  it('assignee: theo tên compareVi, "Chưa giao" cuối', () => {
    const groups = groupTasks(TASKS, 'assignee');
    expect(groups.map((g) => g.label)).toEqual(['Ánh Nguyệt', 'Đặng Hà', 'Trần Bình', 'Chưa giao']);
    expect(ids(groups[2].tasks)).toEqual(['CV-1', 'CV-5']);
    expect(ids(groups[3].tasks)).toEqual(['CV-3']);
  });

  it('assignee: không có việc chưa giao thì không có nhóm "Chưa giao"', () => {
    const groups = groupTasks(
      TASKS.filter((x) => x.assignee),
      'assignee',
    );
    expect(groups.map((g) => g.label)).not.toContain('Chưa giao');
  });

  it('none: một nhóm "Tất cả công việc"', () => {
    const groups = groupTasks(TASKS, 'none');
    expect(groups).toHaveLength(1);
    expect(groups[0].key).toBe('all');
    expect(groups[0].label).toBe('Tất cả công việc');
    expect(ids(groups[0].tasks)).toEqual(ids(TASKS));
  });
});

describe('sortTasks', () => {
  it('due: tăng dần, null cuối', () => {
    expect(ids(sortTasks(TASKS, 'due'))).toEqual(['CV-4', 'CV-5', 'CV-2', 'CV-1', 'CV-3']);
  });

  it('priority: khẩn cấp → thấp, hòa thì theo due', () => {
    expect(ids(sortTasks(TASKS, 'priority'))).toEqual(['CV-4', 'CV-5', 'CV-2', 'CV-3', 'CV-1']);
  });

  it('created: mới nhất trước', () => {
    expect(ids(sortTasks(TASKS, 'created'))).toEqual(['CV-4', 'CV-2', 'CV-5', 'CV-3', 'CV-1']);
  });

  it('trả mảng mới, không đổi mảng vào', () => {
    const before = ids(TASKS);
    for (const by of ['due', 'priority', 'created'] as const) {
      const out = sortTasks(TASKS, by);
      expect(out).not.toBe(TASKS);
      expect(ids(TASKS)).toEqual(before);
    }
  });
});
