'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckSquare,
  Filter,
  MoreHorizontal,
  Plus,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { formatDate } from '@core/lib/format';
import { cn } from '@core/lib/utils';
import { Avatar } from '@core/ui/avatar/avatar';
import { Badge } from '@core/ui/badge/badge';
import { Button } from '@core/ui/button/button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@core/ui/dropdown-menu/dropdown-menu';
import { EmptyState } from '@core/ui/empty-state/empty-state';
import { IconButton } from '@core/ui/icon-button/icon-button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@core/ui/select/select';
import { Skeleton } from '@core/ui/skeleton/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@core/ui/tabs/tabs';
import { toast } from '@core/ui/toast/toast';
import { Tooltip, TooltipContent, TooltipTrigger } from '@core/ui/tooltip/tooltip';
import type { ViewStatus } from '../status';
import {
  PRIORITY_LABEL,
  PRIORITY_ORDER,
  PRIORITY_VARIANT,
  STATUS_LABEL,
  STATUS_ORDER,
  filterTasks,
  groupTasks,
  isTaskOverdue,
  sortTasks,
  type Task,
  type TaskGroupBy,
  type TaskPriority,
  type TaskSortBy,
  type TaskStatus,
} from './task-utils';

export interface TaskListProps {
  tasks: Task[];
  status: ViewStatus;
  detailHref: (taskId: string) => string;
  overviewHref: string;
  onRetry?: () => void;
  onCreate?: () => void;
  onChangeStatus?: (taskId: string, nextStatus: TaskStatus) => void;
}

const SKELETON_GROUPS = [1, 2];
const SKELETON_ITEMS = [1, 2, 3];

export function TaskList({
  tasks,
  status,
  detailHref,
  overviewHref,
  onRetry,
  onCreate,
  onChangeStatus,
}: TaskListProps) {
  const groupSelectId = useId();
  const sortSelectId = useId();

  const [view, setView] = useState<'list' | 'board'>('list');
  const [selectedStatuses, setSelectedStatuses] = useState<TaskStatus[]>([]);
  const [selectedPriorities, setSelectedPriorities] = useState<TaskPriority[]>([]);
  const [groupBy, setGroupBy] = useState<TaskGroupBy>('status');
  const [sortBy, setSortBy] = useState<TaskSortBy>('due');

  const actionButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const pendingActionFocusRef = useRef<string | null>(null);

  useEffect(() => {
    const targetId = pendingActionFocusRef.current;
    if (!targetId) return;
    pendingActionFocusRef.current = null;
    const button = actionButtonRefs.current.get(targetId);
    if (button && document.contains(button)) {
      button.focus();
    }
  }, [tasks, view]);

  const filteredAndSorted = useMemo(() => {
    const filtered = filterTasks(tasks, {
      statuses: selectedStatuses,
      priorities: selectedPriorities,
    });
    return sortTasks(filtered, sortBy);
  }, [tasks, selectedStatuses, selectedPriorities, sortBy]);

  const listGroups = useMemo(
    () => groupTasks(filteredAndSorted, groupBy).filter((group) => group.tasks.length > 0),
    [filteredAndSorted, groupBy],
  );

  const boardGroups = useMemo(
    () => groupTasks(filteredAndSorted, 'status'),
    [filteredAndSorted],
  );

  const hasFilters = selectedStatuses.length > 0 || selectedPriorities.length > 0;

  function toggleStatusFilter(value: TaskStatus) {
    setSelectedStatuses((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value],
    );
  }

  function togglePriorityFilter(value: TaskPriority) {
    setSelectedPriorities((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value],
    );
  }

  function clearFilters() {
    setSelectedStatuses([]);
    setSelectedPriorities([]);
  }

  function handleMoveStatus(task: Task, targetStatus: TaskStatus) {
    const previousStatus = task.status;
    pendingActionFocusRef.current = task.id;
    onChangeStatus?.(task.id, targetStatus);
    toast.success(`Đã chuyển ${task.id} sang ${STATUS_LABEL[targetStatus]}`, {
      action: {
        label: 'Hoàn tác',
        onClick: () => {
          pendingActionFocusRef.current = task.id;
          onChangeStatus?.(task.id, previousStatus);
        },
      },
    });
  }

  return (
    <div className="space-y-4">
      {status === 'loading' && (
        <div
          aria-busy="true"
          className="space-y-4"
        >
          <span className="sr-only">Đang tải danh sách công việc</span>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-control-md w-44" />
              <Skeleton className="h-control-md w-24" />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Skeleton className="h-control-md w-36" />
              <Skeleton className="h-control-md w-36" />
            </div>
          </div>

          {SKELETON_GROUPS.map((groupIdx) => (
            <div
              key={groupIdx}
              className="overflow-hidden rounded-lg border border-border bg-surface-raised"
            >
              <div className="border-b border-border bg-surface-muted px-4 py-2.5">
                <Skeleton className="h-4 w-36" />
              </div>
              <div className="divide-y divide-border">
                {SKELETON_ITEMS.map((itemIdx) => (
                  <div
                    key={itemIdx}
                    className="flex h-row items-center justify-between gap-3 px-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Skeleton className="h-4 w-14" />
                      <Skeleton className="h-4 w-56" />
                    </div>
                    <div className="hidden items-center gap-3 sm:flex">
                      <Skeleton className="h-5 w-20" />
                      <Skeleton className="size-6 rounded-full" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {(status === 'empty' || (status === 'ready' && tasks.length === 0)) && (
        <EmptyState
          icon={<CheckSquare aria-hidden="true" />}
          title="Chưa có công việc"
          description="Danh sách công việc hiện đang trống. Hãy tạo đầu việc đầu tiên để phân công cho nhóm."
          action={
            <Button variant="secondary" onClick={onCreate}>
              <Plus aria-hidden="true" className="size-4" />
              Tạo công việc
            </Button>
          }
        />
      )}

      {status === 'error' && (
        <EmptyState
          icon={<AlertCircle aria-hidden="true" />}
          title="Không tải được danh sách công việc."
          description="Kết nối dữ liệu tạm thời bị gián đoạn. Hãy thử tải lại danh sách."
          action={
            <Button variant="secondary" onClick={onRetry}>
              Thử lại
            </Button>
          }
        />
      )}

      {status === 'forbidden' && (
        <EmptyState
          icon={<ShieldAlert aria-hidden="true" />}
          title="Bạn không có quyền xem công việc"
          description="Liên hệ quản trị viên để được cấp quyền."
          action={
            <Button variant="outline" asChild>
              <a href={overviewHref}>Về tổng quan</a>
            </Button>
          }
        />
      )}

      {status === 'ready' && tasks.length > 0 && (
        <Tabs
          value={view}
          onValueChange={(next) => setView(next as 'list' | 'board')}
          className="gap-4"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <TabsList variant="segmented" aria-label="Chế độ xem">
                  <TabsTrigger value="list">Danh sách</TabsTrigger>
                  <TabsTrigger value="board">Bảng</TabsTrigger>
                </TabsList>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline">
                      <Filter aria-hidden="true" className="size-4" />
                      Bộ lọc
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-56">
                    <DropdownMenuLabel>Trạng thái</DropdownMenuLabel>
                    {STATUS_ORDER.map((statusOption) => (
                      <DropdownMenuCheckboxItem
                        key={statusOption}
                        checked={selectedStatuses.includes(statusOption)}
                        onCheckedChange={() => toggleStatusFilter(statusOption)}
                        onSelect={(event) => event.preventDefault()}
                      >
                        {STATUS_LABEL[statusOption]}
                      </DropdownMenuCheckboxItem>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>Độ ưu tiên</DropdownMenuLabel>
                    {PRIORITY_ORDER.map((priorityOption) => (
                      <DropdownMenuCheckboxItem
                        key={priorityOption}
                        checked={selectedPriorities.includes(priorityOption)}
                        onCheckedChange={() => togglePriorityFilter(priorityOption)}
                        onSelect={(event) => event.preventDefault()}
                      >
                        {PRIORITY_LABEL[priorityOption]}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              <div className="flex flex-wrap items-end gap-3">
                {view === 'list' && (
                  <div className="space-y-1">
                    <label
                      htmlFor={groupSelectId}
                      className="block text-xs font-medium text-text-muted"
                    >
                      Nhóm theo
                    </label>
                    <Select
                      value={groupBy}
                      onValueChange={(next) => setGroupBy(next as TaskGroupBy)}
                    >
                      <SelectTrigger id={groupSelectId} size="sm" className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="status">Trạng thái</SelectItem>
                        <SelectItem value="priority">Độ ưu tiên</SelectItem>
                        <SelectItem value="assignee">Người phụ trách</SelectItem>
                        <SelectItem value="none">Không nhóm</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-1">
                  <label
                    htmlFor={sortSelectId}
                    className="block text-xs font-medium text-text-muted"
                  >
                    Sắp xếp theo
                  </label>
                  <Select
                    value={sortBy}
                    onValueChange={(next) => setSortBy(next as TaskSortBy)}
                  >
                    <SelectTrigger id={sortSelectId} size="sm" className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="due">Hạn chót</SelectItem>
                      <SelectItem value="priority">Độ ưu tiên</SelectItem>
                      <SelectItem value="created">Ngày tạo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {hasFilters && (
              <div
                aria-label="Bộ lọc đang bật"
                className="flex flex-wrap items-center gap-2"
              >
                {selectedStatuses.map((item) => {
                  const chipText = `Trạng thái: ${STATUS_LABEL[item]}`;
                  return (
                    <div
                      key={`status-${item}`}
                      className="inline-flex items-center gap-1 rounded-md border border-border bg-surface-raised py-0.5 pr-0.5 pl-2"
                    >
                      <Badge variant="neutral">{chipText}</Badge>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <IconButton
                            size="sm"
                            variant="ghost"
                            aria-label={`Bỏ lọc ${chipText}`}
                            onClick={() => toggleStatusFilter(item)}
                          >
                            <X aria-hidden="true" className="size-3.5" />
                          </IconButton>
                        </TooltipTrigger>
                        <TooltipContent>Bỏ lọc</TooltipContent>
                      </Tooltip>
                    </div>
                  );
                })}

                {selectedPriorities.map((item) => {
                  const chipText = `Độ ưu tiên: ${PRIORITY_LABEL[item]}`;
                  return (
                    <div
                      key={`priority-${item}`}
                      className="inline-flex items-center gap-1 rounded-md border border-border bg-surface-raised py-0.5 pr-0.5 pl-2"
                    >
                      <Badge variant="neutral">{chipText}</Badge>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <IconButton
                            size="sm"
                            variant="ghost"
                            aria-label={`Bỏ lọc ${chipText}`}
                            onClick={() => togglePriorityFilter(item)}
                          >
                            <X aria-hidden="true" className="size-3.5" />
                          </IconButton>
                        </TooltipTrigger>
                        <TooltipContent>Bỏ lọc</TooltipContent>
                      </Tooltip>
                    </div>
                  );
                })}

                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Xóa bộ lọc
                </Button>
              </div>
            )}
          </div>

          <TabsContent value="list" className="space-y-4">
            {filteredAndSorted.length === 0 ? (
              <EmptyState
                icon={<Search aria-hidden="true" />}
                title="Không có công việc phù hợp"
                description="Không có đầu việc nào khớp bộ lọc đã chọn. Hãy xóa bộ lọc để xem toàn bộ danh sách."
                action={
                  <Button variant="secondary" onClick={clearFilters}>
                    Xóa bộ lọc
                  </Button>
                }
              />
            ) : (
              listGroups.map((group) => (
                <section
                  key={group.key}
                  className="overflow-hidden rounded-lg border border-border bg-surface-raised"
                >
                  <div className="border-b border-border bg-surface-muted px-4 py-2">
                    <h2 className="text-sm font-semibold text-text">
                      {group.label} ({group.tasks.length})
                    </h2>
                  </div>

                  <ul className="divide-y divide-border">
                    {group.tasks.map((task) => {
                      const overdue = isTaskOverdue(task);
                      return (
                        <li
                          key={task.id}
                          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 transition-colors duration-(--ds-duration-fast) ease-standard hover:bg-surface-hover"
                        >
                          <div className="flex min-w-0 flex-1 basis-64 items-baseline gap-2.5">
                            <span className="shrink-0 font-mono text-xs text-text-muted">
                              {task.id}
                            </span>
                            <a
                              href={detailHref(task.id)}
                              className={cn(
                                'min-w-0 rounded-sm text-sm font-medium text-text',
                                'transition-colors duration-(--ds-duration-fast) ease-standard hover:text-text-link hover:underline',
                                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
                              )}
                            >
                              {task.title}
                            </a>
                          </div>

                          <div className="flex flex-wrap items-center gap-3 text-xs">
                            <Badge variant={PRIORITY_VARIANT[task.priority]}>
                              {PRIORITY_LABEL[task.priority]}
                            </Badge>

                            <div className="flex items-center gap-1.5 text-text-muted">
                              {task.assignee ? (
                                <>
                                  <Avatar name={task.assignee} size="sm" aria-hidden="true" />
                                  <span className="text-text">{task.assignee}</span>
                                </>
                              ) : (
                                <span>Chưa giao</span>
                              )}
                            </div>

                            {task.due && (
                              <div className="flex items-center gap-1.5 tabular-nums text-text-muted">
                                <Calendar aria-hidden="true" className="size-3.5 shrink-0" />
                                <span>{formatDate(task.due)}</span>
                                {overdue && <Badge variant="danger">Quá hạn</Badge>}
                              </div>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))
            )}
          </TabsContent>

          <TabsContent value="board">
            {filteredAndSorted.length === 0 ? (
              <EmptyState
                icon={<Search aria-hidden="true" />}
                title="Không có công việc phù hợp"
                description="Không có đầu việc nào khớp bộ lọc đã chọn. Hãy xóa bộ lọc để xem lại toàn bộ bảng."
                action={
                  <Button variant="secondary" onClick={clearFilters}>
                    Xóa bộ lọc
                  </Button>
                }
              />
            ) : (
              <div
                role="region"
                aria-label="Bảng công việc"
                // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
                tabIndex={0}
                className="w-full overflow-x-auto pb-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                <div className="flex items-start gap-3">
                  {boardGroups.map((group) => (
                    <section
                      key={group.key}
                      className="flex w-72 shrink-0 flex-col gap-2.5 rounded-lg border border-border bg-surface-muted p-3 lg:w-auto lg:min-w-60 lg:flex-1"
                    >
                      <h2 className="px-0.5 text-sm font-semibold text-text">
                        {group.label} ({group.tasks.length})
                      </h2>

                      {group.tasks.length === 0 ? (
                        <p className="rounded-md border border-dashed border-border bg-surface px-3 py-4 text-center text-xs text-text-muted">
                          Chưa có công việc
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          {group.tasks.map((task) => {
                            const overdue = isTaskOverdue(task);
                            return (
                              <article
                                key={task.id}
                                className="space-y-2.5 rounded-md border border-border bg-surface-raised p-3"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-xs text-text-muted">
                                    {task.id}
                                  </span>

                                  <DropdownMenu>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <DropdownMenuTrigger asChild>
                                          <IconButton
                                            ref={(el) => {
                                              if (el) actionButtonRefs.current.set(task.id, el);
                                              else actionButtonRefs.current.delete(task.id);
                                            }}
                                            size="sm"
                                            variant="ghost"
                                            aria-label={`Thao tác cho ${task.id}`}
                                          >
                                            <MoreHorizontal
                                              aria-hidden="true"
                                              className="size-4"
                                            />
                                          </IconButton>
                                        </DropdownMenuTrigger>
                                      </TooltipTrigger>
                                      <TooltipContent>Chuyển trạng thái</TooltipContent>
                                    </Tooltip>

                                    <DropdownMenuContent
                                      align="end"
                                      onCloseAutoFocus={(event) => {
                                        if (pendingActionFocusRef.current === task.id) {
                                          event.preventDefault();
                                        }
                                      }}
                                    >
                                      {STATUS_ORDER.filter(
                                        (targetStatus) => targetStatus !== task.status,
                                      ).map((targetStatus) => (
                                        <DropdownMenuItem
                                          key={targetStatus}
                                          onSelect={() =>
                                            handleMoveStatus(task, targetStatus)
                                          }
                                        >
                                          Chuyển sang {STATUS_LABEL[targetStatus]}
                                        </DropdownMenuItem>
                                      ))}
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>

                                <a
                                  href={detailHref(task.id)}
                                  className="block rounded-sm text-sm font-medium text-text transition-colors duration-(--ds-duration-fast) ease-standard hover:text-text-link hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                                >
                                  {task.title}
                                </a>

                                <div className="flex flex-wrap items-center gap-1.5">
                                  <Badge variant={PRIORITY_VARIANT[task.priority]}>
                                    {PRIORITY_LABEL[task.priority]}
                                  </Badge>
                                  {overdue && <Badge variant="danger">Quá hạn</Badge>}
                                </div>

                                <div className="flex items-center justify-between gap-2 border-t border-border pt-2 text-xs text-text-muted">
                                  <div className="flex min-w-0 items-center gap-1.5">
                                    {task.assignee ? (
                                      <>
                                        <Avatar
                                          name={task.assignee}
                                          size="sm"
                                          aria-hidden="true"
                                        />
                                        <span className="truncate text-text">
                                          {task.assignee}
                                        </span>
                                      </>
                                    ) : (
                                      <span>Chưa giao</span>
                                    )}
                                  </div>
                                  {task.due && (
                                    <span className="shrink-0 tabular-nums">
                                      {formatDate(task.due)}
                                    </span>
                                  )}
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      )}
                    </section>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
