'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import { formatDate, formatDateTime } from '@core/lib/format';
import { Avatar } from '@core/ui/avatar/avatar';
import { Badge } from '@core/ui/badge/badge';
import { Button } from '@core/ui/button/button';
import { Field } from '@core/ui/field/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@core/ui/select/select';
import { Textarea } from '@core/ui/textarea/textarea';
import { toast } from '@core/ui/toast/toast';
import {
  PRIORITY_LABEL,
  PRIORITY_ORDER,
  PRIORITY_VARIANT,
  STATUS_LABEL,
  STATUS_ORDER,
  STATUS_VARIANT,
  isTaskOverdue,
  type Task,
  type TaskActivity,
  type TaskComment,
  type TaskPriority,
  type TaskStatus,
} from './task-utils';

export interface TaskDetailProps {
  task: Task;
  activities: TaskActivity[];
  comments: TaskComment[];
  onChangeStatus?: (nextStatus: TaskStatus) => void;
  onChangePriority?: (nextPriority: TaskPriority) => void;
  onAddComment?: (content: string) => void;
}

export function TaskDetail({
  task,
  activities,
  comments,
  onChangeStatus,
  onChangePriority,
  onAddComment,
}: TaskDetailProps) {
  const statusSelectId = useId();
  const prioritySelectId = useId();

  const [commentDraft, setCommentDraft] = useState('');
  const [commentError, setCommentError] = useState<string | undefined>(undefined);
  const commentRef = useRef<HTMLTextAreaElement | null>(null);

  const overdue = isTaskOverdue(task);

  function handleStatusChange(next: string) {
    const nextStatus = next as TaskStatus;
    onChangeStatus?.(nextStatus);
    toast.success('Đã cập nhật trạng thái');
  }

  function handlePriorityChange(next: string) {
    const nextPriority = next as TaskPriority;
    onChangePriority?.(nextPriority);
    toast.success('Đã cập nhật độ ưu tiên');
  }

  function handleCommentSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = commentDraft.trim();
    if (!trimmed) {
      setCommentError('Nhập nội dung bình luận');
      commentRef.current?.focus();
      return;
    }
    onAddComment?.(trimmed);
    setCommentDraft('');
    setCommentError(undefined);
    toast.success('Đã gửi bình luận');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 border-b border-border pb-4">
        <span className="font-mono text-xs font-medium text-text-muted">{task.id}</span>
        <Badge variant={STATUS_VARIANT[task.status]}>{STATUS_LABEL[task.status]}</Badge>
        <Badge variant={PRIORITY_VARIANT[task.priority]}>
          {PRIORITY_LABEL[task.priority]}
        </Badge>
        {overdue && <Badge variant="danger">Quá hạn</Badge>}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <section
            aria-labelledby="task-description-heading"
            className="rounded-lg border border-border bg-surface-raised p-4"
          >
            <h2
              id="task-description-heading"
              className="mb-2 text-base font-semibold text-text"
            >
              Mô tả
            </h2>
            <p className="text-sm leading-relaxed text-text">
              {task.description ?? 'Chưa có mô tả chi tiết cho công việc này.'}
            </p>
          </section>

          <section
            aria-labelledby="task-activity-heading"
            className="rounded-lg border border-border bg-surface-raised p-4"
          >
            <h2
              id="task-activity-heading"
              className="mb-3 text-base font-semibold text-text"
            >
              Hoạt động
            </h2>
            <ol className="divide-y divide-border">
              {activities.map((item) => (
                <li key={item.id} className="space-y-1 py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
                    <span className="font-medium text-text">{item.actor}</span>
                    <time dateTime={item.timestamp} className="tabular-nums">
                      {formatDateTime(item.timestamp)}
                    </time>
                  </div>
                  <p className="text-sm text-text">{item.summary}</p>
                </li>
              ))}
            </ol>
          </section>

          <section
            aria-labelledby="task-comments-heading"
            className="space-y-4 rounded-lg border border-border bg-surface-raised p-4"
          >
            <h2 id="task-comments-heading" className="text-base font-semibold text-text">
              Bình luận
            </h2>

            <form onSubmit={handleCommentSubmit} noValidate className="space-y-3">
              <Field label="Bình luận" error={commentError}>
                {(controlProps) => (
                  <Textarea
                    {...controlProps}
                    ref={commentRef}
                    rows={3}
                    placeholder="Nhập cập nhật tiến độ hoặc trao đổi với nhóm…"
                    value={commentDraft}
                    onChange={(event) => {
                      setCommentDraft(event.target.value);
                      if (commentError && event.target.value.trim()) {
                        setCommentError(undefined);
                      }
                    }}
                    onBlur={() => {
                      if (commentError && commentDraft.trim()) {
                        setCommentError(undefined);
                      }
                    }}
                  />
                )}
              </Field>
              <div className="flex justify-end">
                <Button type="submit" variant="primary">
                  Gửi bình luận
                </Button>
              </div>
            </form>

            {comments.length > 0 && (
              <ul className="divide-y divide-border border-t border-border pt-3">
                {comments.map((comment) => (
                  <li key={comment.id} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-muted">
                      <div className="flex items-center gap-2">
                        <Avatar name={comment.author} size="sm" aria-hidden="true" />
                        <span className="font-medium text-text">{comment.author}</span>
                      </div>
                      <time dateTime={comment.timestamp} className="tabular-nums">
                        {formatDateTime(comment.timestamp)}
                      </time>
                    </div>
                    <p className="text-sm text-text">{comment.content}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-4">
          <section
            aria-labelledby="task-properties-heading"
            className="space-y-4 rounded-lg border border-border bg-surface-raised p-4"
          >
            <h2
              id="task-properties-heading"
              className="text-base font-semibold text-text"
            >
              Thuộc tính
            </h2>

            <div className="space-y-1.5">
              <label
                htmlFor={statusSelectId}
                className="block text-sm font-medium text-text"
              >
                Trạng thái
              </label>
              <Select value={task.status} onValueChange={handleStatusChange}>
                <SelectTrigger id={statusSelectId} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_ORDER.map((statusOption) => (
                    <SelectItem key={statusOption} value={statusOption}>
                      {STATUS_LABEL[statusOption]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor={prioritySelectId}
                className="block text-sm font-medium text-text"
              >
                Độ ưu tiên
              </label>
              <Select value={task.priority} onValueChange={handlePriorityChange}>
                <SelectTrigger id={prioritySelectId} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITY_ORDER.map((priorityOption) => (
                    <SelectItem key={priorityOption} value={priorityOption}>
                      {PRIORITY_LABEL[priorityOption]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <dl className="space-y-3 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-text-muted">Người phụ trách</dt>
                <dd className="flex items-center gap-2 font-medium text-text">
                  {task.assignee ? (
                    <>
                      <Avatar name={task.assignee} size="sm" aria-hidden="true" />
                      <span>{task.assignee}</span>
                    </>
                  ) : (
                    <span className="font-normal text-text-muted">Chưa giao</span>
                  )}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-text-muted">Hạn chót</dt>
                <dd className="flex items-center gap-1.5 tabular-nums text-text">
                  {task.due ? formatDate(task.due) : 'Chưa đặt'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-text-muted">Ngày tạo</dt>
                <dd className="tabular-nums text-text">
                  {formatDateTime(task.createdAt)}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
