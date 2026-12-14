'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { formatDate, formatTime, parseLocalDate } from '@core/lib/format';
import { cn } from '@core/lib/utils';
import { Button } from '@core/ui/button/button';
import { Checkbox } from '@core/ui/checkbox/checkbox';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@core/ui/dialog/alert-dialog';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@core/ui/dialog/dialog';
import { EmptyState } from '@core/ui/empty-state/empty-state';
import { Field } from '@core/ui/field/field';
import { IconButton } from '@core/ui/icon-button/icon-button';
import { Input } from '@core/ui/input/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@core/ui/select/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@core/ui/sheet/sheet';
import { Skeleton } from '@core/ui/skeleton/skeleton';
import { Switch } from '@core/ui/switch/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@core/ui/tabs/tabs';
import { toast } from '@core/ui/toast/toast';
import { Tooltip, TooltipContent, TooltipTrigger } from '@core/ui/tooltip/tooltip';
import type { ViewStatus } from '../status';
import {
  CATEGORY_CLASS,
  FULL_WEEKDAY_LABEL,
  SHORT_WEEKDAY_LABEL,
  addDays,
  eventsOnDay,
  formatDayGroupHeading,
  formatMonthTitle,
  formatShortDayMonth,
  formatWeekRange,
  freeSlots,
  isSameDay,
  layoutDay,
  monthGrid,
  toDateInputValue,
  weekDays,
  type CalendarDef,
  type CalendarEvent,
  type CalendarView,
} from './calendar-utils';

export interface CalendarProps {
  calendars: CalendarDef[];
  events: CalendarEvent[];
  today: Date;
  status: ViewStatus;
  overviewHref: string;
  createOpen?: boolean;
  onCreateOpenChange?: (open: boolean) => void;
  onCreateEvent?: (event: Omit<CalendarEvent, 'id'>) => void;
  onDeleteEvent?: (eventId: string) => void;
  onRetry?: () => void;
}

interface CreateFormErrors {
  title?: string;
  end?: string;
}

const START_HOUR = 7;
const END_HOUR = 20;
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);
const HOUR_HEIGHT = 56;
const GRID_HEIGHT = HOURS.length * HOUR_HEIGHT;
const SKELETON_DAYS = [0, 1, 2, 3, 4, 5, 6];
const SKELETON_SLOTS = [0, 1, 2, 3, 4, 5];

function minutesSinceStart(date: Date): number {
  return (date.getHours() - START_HOUR) * 60 + date.getMinutes();
}

function defaultDateForPeriod(view: CalendarView, anchor: Date, today: Date): string {
  if (view === 'month') {
    const sameMonth =
      today.getFullYear() === anchor.getFullYear() && today.getMonth() === anchor.getMonth();
    return toDateInputValue(sameMonth ? today : new Date(anchor.getFullYear(), anchor.getMonth(), 1));
  }
  const days = weekDays(anchor);
  const todayInWeek = days.some((day) => isSameDay(day, today));
  return toDateInputValue(todayInWeek ? today : days[0]);
}

export function Calendar({
  calendars,
  events,
  today,
  status,
  overviewHref,
  createOpen: controlledCreateOpen,
  onCreateOpenChange,
  onCreateEvent,
  onDeleteEvent,
  onRetry,
}: CalendarProps) {
  const freeSwitchId = useId();
  const legendId = useId();

  const [view, setView] = useState<CalendarView>('week');
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date(today.getTime()));
  const [visibleCalendarIds, setVisibleCalendarIds] = useState<Set<string>>(
    () => new Set(calendars.map((c) => c.id)),
  );
  const [showFreeSlots, setShowFreeSlots] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [internalCreateOpen, setInternalCreateOpen] = useState(false);

  const isCreateControlled = controlledCreateOpen !== undefined;
  const createOpen = isCreateControlled ? controlledCreateOpen : internalCreateOpen;

  const [formTitle, setFormTitle] = useState('');
  const [formCalendarId, setFormCalendarId] = useState(() => calendars[0]?.id ?? '');
  const [formDate, setFormDate] = useState(() => toDateInputValue(today));
  const [formStart, setFormStart] = useState('09:00');
  const [formEnd, setFormEnd] = useState('10:00');
  const [formErrors, setFormErrors] = useState<CreateFormErrors>({});

  const periodHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const sheetReturnFocusRef = useRef<HTMLElement | null>(null);
  const pendingHeadingFocusRef = useRef(false);
  const alertDeletingRef = useRef(false);
  const cancelDeleteRef = useRef<HTMLButtonElement | null>(null);
  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const endInputRef = useRef<HTMLInputElement | null>(null);

  const calendarMap = useMemo(
    () => new Map(calendars.map((cal) => [cal.id, cal])),
    [calendars],
  );

  const visibleEvents = useMemo(
    () => events.filter((event) => visibleCalendarIds.has(event.calendarId)),
    [events, visibleCalendarIds],
  );

  const selectedEvent = useMemo(
    () => events.find((event) => event.id === selectedEventId) ?? null,
    [events, selectedEventId],
  );

  const currentWeekDays = useMemo(() => weekDays(anchorDate), [anchorDate]);
  const currentMonthGrid = useMemo(() => monthGrid(anchorDate), [anchorDate]);

  const periodLabel = useMemo(
    () => (view === 'month' ? formatMonthTitle(anchorDate) : formatWeekRange(anchorDate)),
    [view, anchorDate],
  );

  const prevLabel = view === 'month' ? 'Tháng trước' : 'Tuần trước';
  const nextLabel = view === 'month' ? 'Tháng sau' : 'Tuần sau';

  const resetCreateForm = useCallback(() => {
    const firstVisible = calendars.find((c) => visibleCalendarIds.has(c.id)) ?? calendars[0];
    setFormTitle('');
    setFormCalendarId(firstVisible?.id ?? '');
    setFormDate(defaultDateForPeriod(view, anchorDate, today));
    setFormStart('09:00');
    setFormEnd('10:00');
    setFormErrors({});
  }, [calendars, visibleCalendarIds, view, anchorDate, today]);

  function setCreateDialogOpen(nextOpen: boolean) {
    if (nextOpen) {
      resetCreateForm();
    }
    if (!isCreateControlled) {
      setInternalCreateOpen(nextOpen);
    }
    onCreateOpenChange?.(nextOpen);
  }

  // Đồng bộ giá trị mặc định khi dialog được mở từ nút trên thanh công cụ bên ngoài.
  const prevControlledOpenRef = useRef(false);
  useEffect(() => {
    if (controlledCreateOpen && !prevControlledOpenRef.current) {
      resetCreateForm();
    }
    prevControlledOpenRef.current = Boolean(controlledCreateOpen);
  }, [controlledCreateOpen, resetCreateForm]);

  function handleNavigate(dir: -1 | 1) {
    setAnchorDate((prev) => {
      if (view === 'month') {
        return new Date(prev.getFullYear(), prev.getMonth() + dir, 1);
      }
      return addDays(prev, dir * 7);
    });
  }

  function handleToday() {
    setAnchorDate(new Date(today.getTime()));
  }

  function handleToggleCalendar(calId: string, checked: boolean) {
    setVisibleCalendarIds((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(calId);
      } else {
        next.delete(calId);
      }
      return next;
    });
  }

  function openEventDetail(eventId: string, triggerEl: HTMLElement) {
    sheetReturnFocusRef.current = triggerEl;
    pendingHeadingFocusRef.current = false;
    alertDeletingRef.current = false;
    setSelectedEventId(eventId);
  }

  function handleConfirmDelete() {
    if (!selectedEvent) return;
    const idToDelete = selectedEvent.id;
    pendingHeadingFocusRef.current = true;
    alertDeletingRef.current = true;
    setDeleteConfirmOpen(false);
    setSelectedEventId(null);
    onDeleteEvent?.(idToDelete);
    toast.success('Đã xóa sự kiện');
  }

  function validateTitle(value: string): string | undefined {
    return value.trim() ? undefined : 'Nhập tiêu đề sự kiện';
  }

  function validateEnd(start: string, end: string): string | undefined {
    if (!start || !end) return undefined;
    return end > start ? undefined : 'Giờ kết thúc phải sau giờ bắt đầu';
  }

  function handleCreateSubmit(event: FormEvent) {
    event.preventDefault();
    const titleError = validateTitle(formTitle);
    const endError = validateEnd(formStart, formEnd);
    const nextErrors: CreateFormErrors = { title: titleError, end: endError };
    setFormErrors(nextErrors);

    if (titleError) {
      titleInputRef.current?.focus();
      return;
    }
    if (endError) {
      endInputRef.current?.focus();
      return;
    }

    const calendarId = formCalendarId || calendars[0]?.id || '';
    const dateValue = formDate || toDateInputValue(today);
    const startIso = `${dateValue}T${formStart}`;
    const endIso = `${dateValue}T${formEnd}`;

    onCreateEvent?.({
      title: formTitle.trim(),
      calendarId,
      start: startIso,
      end: endIso,
    });

    setVisibleCalendarIds((prev) => {
      if (prev.has(calendarId)) return prev;
      const next = new Set(prev);
      next.add(calendarId);
      return next;
    });
    setAnchorDate(parseLocalDate(dateValue));
    setCreateDialogOpen(false);
    toast.success('Đã tạo sự kiện');
  }

  const createDialog = (
    <Dialog open={createOpen} onOpenChange={setCreateDialogOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tạo sự kiện</DialogTitle>
          <DialogDescription>
            Nhập thông tin thời gian và lịch để thêm sự kiện mới.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleCreateSubmit} noValidate className="space-y-4">
          <Field label="Tiêu đề" required error={formErrors.title}>
            {(controlProps) => (
              <Input
                {...controlProps}
                ref={titleInputRef}
                value={formTitle}
                onChange={(e) => {
                  const next = e.target.value;
                  setFormTitle(next);
                  if (formErrors.title && next.trim()) {
                    setFormErrors((prev) => ({ ...prev, title: undefined }));
                  }
                }}
                onBlur={() => {
                  setFormErrors((prev) => ({ ...prev, title: validateTitle(formTitle) }));
                }}
              />
            )}
          </Field>

          <Field label="Lịch">
            {(controlProps) => (
              <Select value={formCalendarId} onValueChange={setFormCalendarId}>
                <SelectTrigger id={controlProps.id} aria-describedby={controlProps['aria-describedby']}>
                  <SelectValue placeholder="Chọn lịch" />
                </SelectTrigger>
                <SelectContent>
                  {calendars.map((cal) => {
                    const colorClass = CATEGORY_CLASS[cal.color];
                    const CalIcon = cal.icon;
                    return (
                      <SelectItem key={cal.id} value={cal.id}>
                        <span className="inline-flex items-center gap-2">
                          <span
                            aria-hidden="true"
                            className={cn('size-2.5 shrink-0 rounded-full', colorClass.swatch)}
                          />
                          <CalIcon
                            aria-hidden="true"
                            className={cn('size-3.5 shrink-0', colorClass.icon)}
                          />
                          <span>{cal.name}</span>
                        </span>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            )}
          </Field>

          <Field label="Ngày" required>
            {(controlProps) => (
              <Input
                {...controlProps}
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
              />
            )}
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Bắt đầu" required>
              {(controlProps) => (
                <Input
                  {...controlProps}
                  type="time"
                  value={formStart}
                  onChange={(e) => {
                    const nextStart = e.target.value;
                    setFormStart(nextStart);
                    if (formErrors.end && formEnd > nextStart) {
                      setFormErrors((prev) => ({ ...prev, end: undefined }));
                    }
                  }}
                />
              )}
            </Field>

            <Field label="Kết thúc" required error={formErrors.end}>
              {(controlProps) => (
                <Input
                  {...controlProps}
                  ref={endInputRef}
                  type="time"
                  value={formEnd}
                  onChange={(e) => {
                    const nextEnd = e.target.value;
                    setFormEnd(nextEnd);
                    if (formErrors.end && nextEnd > formStart) {
                      setFormErrors((prev) => ({ ...prev, end: undefined }));
                    }
                  }}
                  onBlur={() => {
                    setFormErrors((prev) => ({
                      ...prev,
                      end: validateEnd(formStart, formEnd),
                    }));
                  }}
                />
              )}
            </Field>
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Hủy</Button>
            </DialogClose>
            <Button type="submit" variant="primary">
              Lưu sự kiện
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );

  if (status === 'loading') {
    return (
      <>
        <div
          aria-busy="true"
          className="flex flex-col gap-4 lg:flex-row lg:items-start"
        >
          <span className="sr-only">Đang tải lịch…</span>
          <div className="space-y-3 rounded-lg border border-border bg-surface-raised p-4 lg:w-52 lg:shrink-0">
            <Skeleton className="h-4 w-16" />
            {SKELETON_SLOTS.slice(0, 5).map((item) => (
              <div key={item} className="flex items-center gap-2">
                <Skeleton className="size-4 rounded-sm" />
                <Skeleton className="h-4 flex-1" />
              </div>
            ))}
          </div>

          <div className="min-w-0 flex-1 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Skeleton className="h-control-sm w-20" />
                <Skeleton className="size-control-sm" />
                <Skeleton className="size-control-sm" />
                <Skeleton className="h-5 w-44" />
              </div>
              <Skeleton className="h-control-sm w-48" />
            </div>

            <div className="rounded-lg border border-border bg-surface-raised p-4">
              <div className="grid grid-cols-7 gap-2 border-b border-border pb-3">
                {SKELETON_DAYS.map((day) => (
                  <Skeleton key={day} className="h-5 w-full" />
                ))}
              </div>
              <div className="mt-3 space-y-4">
                {SKELETON_SLOTS.map((row) => (
                  <div key={row} className="grid grid-cols-7 gap-2">
                    {SKELETON_DAYS.map((col) => (
                      <Skeleton key={col} className="h-12 w-full" />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        {createDialog}
      </>
    );
  }

  if (status === 'empty') {
    return (
      <>
        <EmptyState
          icon={<CalendarIcon aria-hidden="true" />}
          title="Chưa có sự kiện"
          description="Các lịch hẹn, cuộc họp và ca làm sẽ hiển thị tại đây khi được tạo."
          action={
            <Button variant="primary" onClick={() => setCreateDialogOpen(true)}>
              <Plus aria-hidden="true" className="size-4" />
              Tạo sự kiện
            </Button>
          }
        />
        {createDialog}
      </>
    );
  }

  if (status === 'error') {
    return (
      <>
        <EmptyState
          icon={<AlertCircle aria-hidden="true" />}
          title="Không tải được lịch."
          description="Không thể lấy danh sách sự kiện lúc này. Vui lòng thử lại sau ít phút."
          action={
            <Button variant="primary" onClick={() => onRetry?.()}>
              Thử lại
            </Button>
          }
        />
        {createDialog}
      </>
    );
  }

  if (status === 'forbidden') {
    return (
      <>
        <EmptyState
          icon={<ShieldAlert aria-hidden="true" />}
          title="Bạn không có quyền xem lịch"
          description="Liên hệ quản trị viên để được cấp quyền."
          action={
            <Button variant="secondary" asChild>
              <a href={overviewHref}>Về tổng quan</a>
            </Button>
          }
        />
        {createDialog}
      </>
    );
  }

  const listGroups = currentWeekDays
    .map((day) => ({ day, items: eventsOnDay(visibleEvents, day) }))
    .filter((group) => group.items.length > 0);

  const selectedCalendar = selectedEvent ? calendarMap.get(selectedEvent.calendarId) : null;
  const selectedStart = selectedEvent ? parseLocalDate(selectedEvent.start) : null;
  const selectedEnd = selectedEvent ? parseLocalDate(selectedEvent.end) : null;

  return (
    <Tabs
      value={view}
      onValueChange={(next) => setView(next as CalendarView)}
      className="min-w-0 gap-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleToday}>
            Hôm nay
          </Button>
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton
                  variant="outline"
                  size="sm"
                  aria-label={prevLabel}
                  onClick={() => handleNavigate(-1)}
                >
                  <ChevronLeft aria-hidden="true" className="size-4" />
                </IconButton>
              </TooltipTrigger>
              <TooltipContent side="bottom">{prevLabel}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton
                  variant="outline"
                  size="sm"
                  aria-label={nextLabel}
                  onClick={() => handleNavigate(1)}
                >
                  <ChevronRight aria-hidden="true" className="size-4" />
                </IconButton>
              </TooltipTrigger>
              <TooltipContent side="bottom">{nextLabel}</TooltipContent>
            </Tooltip>
          </div>

          <h2
            ref={periodHeadingRef}
            tabIndex={-1}
            className="text-base font-semibold text-text tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            {periodLabel}
          </h2>
          <span className="sr-only" aria-live="polite">
            {periodLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {view === 'week' && (
            <div className="flex items-center gap-2">
              <Switch
                id={freeSwitchId}
                size="sm"
                checked={showFreeSlots}
                onCheckedChange={setShowFreeSlots}
              />
              <label htmlFor={freeSwitchId} className="cursor-pointer text-sm text-text">
                Hiện giờ trống
              </label>
            </div>
          )}

          <TabsList variant="segmented" aria-label="Chế độ xem">
            <TabsTrigger value="week">Tuần</TabsTrigger>
            <TabsTrigger value="month">Tháng</TabsTrigger>
            <TabsTrigger value="list">Danh sách</TabsTrigger>
          </TabsList>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        <fieldset
          aria-labelledby={legendId}
          className="rounded-lg border border-border bg-surface-raised p-3 lg:w-52 lg:shrink-0"
        >
          <legend id={legendId} className="sr-only">
            Lịch
          </legend>
          <p aria-hidden="true" className="mb-2 text-xs font-semibold text-text-muted">
            Lịch
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-2 lg:flex-col lg:gap-y-1.5">
            {calendars.map((cal) => {
              const cbId = `${legendId}-${cal.id}`;
              const colorClass = CATEGORY_CLASS[cal.color];
              const CalIcon = cal.icon;
              return (
                <div key={cal.id} className="flex items-center gap-1.5">
                  <Checkbox
                    id={cbId}
                    checked={visibleCalendarIds.has(cal.id)}
                    onCheckedChange={(checked) =>
                      handleToggleCalendar(cal.id, checked === true)
                    }
                  />
                  <label
                    htmlFor={cbId}
                    className="flex min-w-0 cursor-pointer items-center gap-1.5 text-sm text-text"
                  >
                    <span
                      aria-hidden="true"
                      className={cn('size-2.5 shrink-0 rounded-full', colorClass.swatch)}
                    />
                    <CalIcon
                      aria-hidden="true"
                      className={cn('size-3.5 shrink-0', colorClass.icon)}
                    />
                    <span className="truncate">{cal.name}</span>
                  </label>
                </div>
              );
            })}
          </div>
        </fieldset>

        <div className="min-w-0 flex-1">
          <TabsContent value="week" className="min-w-0">
            <div
              role="region"
              aria-label="Lịch tuần"
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
              tabIndex={0}
              className="overflow-x-auto rounded-lg border border-border bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <div className="min-w-180">
                <div className="flex border-b border-border bg-surface-muted">
                  <div className="w-16 shrink-0 border-r border-border px-2 py-2 text-xs text-text-muted">
                    Giờ
                  </div>
                  <div className="grid flex-1 grid-cols-7">
                    {currentWeekDays.map((day) => {
                      const isToday = isSameDay(day, today);
                      return (
                        <div
                          key={toDateInputValue(day)}
                          aria-current={isToday ? 'date' : undefined}
                          className={cn(
                            'border-r border-border px-2 py-2 text-center text-xs tabular-nums last:border-r-0',
                            isToday
                              ? 'bg-surface-selected font-semibold text-text'
                              : 'font-medium text-text',
                          )}
                        >
                          <span>
                            {SHORT_WEEKDAY_LABEL[day.getDay()]} {formatShortDayMonth(day)}
                          </span>
                          {isToday && <span className="sr-only"> Hôm nay</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex">
                  <div
                    className="relative w-16 shrink-0 border-r border-border bg-surface-muted"
                    style={{ height: GRID_HEIGHT }}
                  >
                    {HOURS.map((hour, index) => (
                      <div
                        key={hour}
                        style={{ top: index * HOUR_HEIGHT, height: HOUR_HEIGHT }}
                        className="absolute right-0 left-0 border-b border-border px-2 pt-1 text-right text-xs tabular-nums text-text-muted last:border-b-0"
                      >
                        {String(hour).padStart(2, '0')}:00
                      </div>
                    ))}
                  </div>

                  <div className="grid flex-1 grid-cols-7">
                    {currentWeekDays.map((day) => {
                      const dayEvents = eventsOnDay(visibleEvents, day);
                      const placed = layoutDay(dayEvents);
                      const slots = showFreeSlots
                        ? freeSlots(dayEvents, day, { from: 8, to: 17, minMinutes: 30 })
                        : [];

                      return (
                        <div
                          key={toDateInputValue(day)}
                          className="relative border-r border-border last:border-r-0"
                          style={{ height: GRID_HEIGHT }}
                        >
                          {HOURS.map((hour, index) => (
                            <div
                              key={hour}
                              aria-hidden="true"
                              style={{ top: index * HOUR_HEIGHT, height: HOUR_HEIGHT }}
                              className="pointer-events-none absolute right-0 left-0 border-b border-border last:border-b-0"
                            />
                          ))}

                          {slots.map((slot) => {
                            const startMin = Math.max(0, minutesSinceStart(slot.start));
                            const endMin = Math.min(
                              HOURS.length * 60,
                              minutesSinceStart(slot.end),
                            );
                            const top = (startMin / 60) * HOUR_HEIGHT;
                            const height = Math.max(((endMin - startMin) / 60) * HOUR_HEIGHT, 24);
                            return (
                              <div
                                key={`${slot.start.toISOString()}-${slot.end.toISOString()}`}
                                style={{ top: top + 1, height: height - 2 }}
                                className="pointer-events-none absolute right-1 left-1 z-0 overflow-hidden rounded-sm border border-dashed border-border-strong bg-surface-muted px-1.5 py-0.5 text-xs tabular-nums text-text-muted"
                              >
                                Trống {formatTime(slot.start)}–{formatTime(slot.end)}
                              </div>
                            );
                          })}

                          {placed.map(({ event, column, columns }) => {
                            const cal = calendarMap.get(event.calendarId);
                            if (!cal) return null;
                            const colorClass = CATEGORY_CLASS[cal.color];
                            const CalIcon = cal.icon;
                            const start = parseLocalDate(event.start);
                            const end = parseLocalDate(event.end);
                            const startMin = Math.max(0, minutesSinceStart(start));
                            const endMin = Math.min(
                              HOURS.length * 60,
                              Math.max(startMin + 30, minutesSinceStart(end)),
                            );
                            const top = (startMin / 60) * HOUR_HEIGHT;
                            const height = Math.max(((endMin - startMin) / 60) * HOUR_HEIGHT, 28);
                            const widthPct = 100 / columns;
                            const leftPct = column * widthPct;
                            const startStr = formatTime(start);
                            const endStr = formatTime(end);
                            const showTime = height >= 42;
                            const showCalName = height >= 64;

                            return (
                              <button
                                key={event.id}
                                type="button"
                                onClick={(e) => openEventDetail(event.id, e.currentTarget)}
                                style={{
                                  top: top + 1,
                                  height: height - 2,
                                  left: `calc(${leftPct}% + 2px)`,
                                  width: `calc(${widthPct}% - 4px)`,
                                }}
                                className={cn(
                                  'absolute z-10 flex min-h-control-sm cursor-pointer flex-col overflow-hidden rounded-sm border-l-2 px-1.5 py-1 text-left text-xs text-text',
                                  'transition-colors duration-(--ds-duration-fast) ease-standard',
                                  'focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
                                  colorClass.surface,
                                  colorClass.border,
                                )}
                              >
                                <span className="flex w-full items-start gap-1 leading-tight">
                                  <CalIcon
                                    aria-hidden="true"
                                    className={cn('mt-0.5 size-3 shrink-0', colorClass.icon)}
                                  />
                                  <span className="truncate font-medium">{event.title}</span>
                                </span>
                                <span className="sr-only">
                                  , {FULL_WEEKDAY_LABEL[day.getDay()]} {formatShortDayMonth(day)},{' '}
                                </span>
                                <span
                                  className={
                                    showTime ? 'block truncate tabular-nums' : 'sr-only'
                                  }
                                >
                                  {startStr}–{endStr}
                                </span>
                                <span className="sr-only">, lịch </span>
                                <span className={showCalName ? 'block truncate' : 'sr-only'}>
                                  {cal.name}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="month" className="min-w-0">
            <div
              role="region"
              aria-label="Lịch tháng"
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
              tabIndex={0}
              className="overflow-x-auto rounded-lg border border-border bg-surface-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <table className="w-full min-w-160 table-fixed border-collapse">
                <thead>
                  <tr className="bg-surface-muted">
                    {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((label) => (
                      <th
                        key={label}
                        scope="col"
                        className="border-b border-r border-border px-2 py-2 text-center text-xs font-medium text-text-muted last:border-r-0"
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {currentMonthGrid.map((week) => (
                    <tr key={toDateInputValue(week[0])}>
                      {week.map((day) => {
                        const inMonth = day.getMonth() === anchorDate.getMonth();
                        const isToday = isSameDay(day, today);
                        const dayEvents = eventsOnDay(visibleEvents, day);
                        const shown = dayEvents.slice(0, 3);
                        const overflow = dayEvents.length - shown.length;

                        return (
                          <td
                            key={toDateInputValue(day)}
                            className={cn(
                              'h-28 align-top border-b border-r border-border p-1.5 last:border-r-0',
                              !inMonth && 'bg-surface-muted',
                            )}
                          >
                            <div className="mb-1 flex items-center justify-between">
                              {isToday ? (
                                <span
                                  aria-current="date"
                                  className="inline-flex size-6 items-center justify-center rounded-full bg-action-primary text-xs font-semibold tabular-nums text-action-primary-text"
                                >
                                  {day.getDate()}
                                  <span className="sr-only"> Hôm nay</span>
                                </span>
                              ) : (
                                <span
                                  className={cn(
                                    'px-1 text-xs tabular-nums',
                                    inMonth ? 'font-medium text-text' : 'text-text-muted',
                                  )}
                                >
                                  {day.getDate()}
                                </span>
                              )}
                            </div>

                            <div className="space-y-1">
                              {shown.map((event) => {
                                const cal = calendarMap.get(event.calendarId);
                                if (!cal) return null;
                                const colorClass = CATEGORY_CLASS[cal.color];
                                const CalIcon = cal.icon;
                                const startStr = formatTime(event.start);
                                const endStr = formatTime(event.end);

                                return (
                                  <button
                                    key={event.id}
                                    type="button"
                                    onClick={(e) => openEventDetail(event.id, e.currentTarget)}
                                    className={cn(
                                      'flex min-h-control-sm w-full cursor-pointer items-center gap-1 rounded-sm border-l-2 px-1.5 py-0.5 text-left text-xs text-text',
                                      'transition-colors duration-(--ds-duration-fast) ease-standard',
                                      'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
                                      colorClass.surface,
                                      colorClass.border,
                                    )}
                                  >
                                    <CalIcon
                                      aria-hidden="true"
                                      className={cn('size-3 shrink-0', colorClass.icon)}
                                    />
                                    <span className="shrink-0 tabular-nums">{startStr}</span>
                                    <span className="truncate font-medium">{event.title}</span>
                                    <span className="sr-only">
                                      , {FULL_WEEKDAY_LABEL[day.getDay()]}{' '}
                                      {formatShortDayMonth(day)}, {startStr}–{endStr}, lịch{' '}
                                      {cal.name}
                                    </span>
                                  </button>
                                );
                              })}

                              {overflow > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setAnchorDate(new Date(day.getTime()));
                                    setView('week');
                                  }}
                                  className="flex min-h-control-sm w-full cursor-pointer items-center rounded-sm px-1.5 text-left text-xs font-medium text-text-link hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                                >
                                  +{overflow} sự kiện
                                  <span className="sr-only"> ngày {formatDate(day)}</span>
                                </button>
                              )}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="list" className="min-w-0">
            <div className="space-y-4">
              {listGroups.length === 0 ? (
                <div className="rounded-lg border border-border bg-surface-raised p-8 text-center text-sm text-text-muted">
                  Không có sự kiện trong tuần này
                </div>
              ) : (
                listGroups.map(({ day, items }) => {
                  const groupHeadingId = `cal-day-${toDateInputValue(day)}`;
                  return (
                    <section key={toDateInputValue(day)} aria-labelledby={groupHeadingId}>
                      <h3
                        id={groupHeadingId}
                        className="mb-2 text-sm font-semibold text-text"
                      >
                        {formatDayGroupHeading(day)}
                      </h3>
                      <ul className="divide-y divide-border rounded-lg border border-border bg-surface-raised">
                        {items.map((event) => {
                          const cal = calendarMap.get(event.calendarId);
                          if (!cal) return null;
                          const colorClass = CATEGORY_CLASS[cal.color];
                          const CalIcon = cal.icon;
                          const startStr = formatTime(event.start);
                          const endStr = formatTime(event.end);

                          return (
                            <li
                              key={event.id}
                              className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5"
                            >
                              <div className="flex min-w-0 flex-wrap items-center gap-3">
                                <span className="w-24 shrink-0 text-xs font-medium tabular-nums text-text-muted">
                                  {startStr}–{endStr}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => openEventDetail(event.id, e.currentTarget)}
                                  className="min-h-control-sm cursor-pointer rounded-sm text-left text-sm font-medium text-text hover:text-text-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                                >
                                  {event.title}
                                  <span className="sr-only">
                                    , {FULL_WEEKDAY_LABEL[day.getDay()]}{' '}
                                    {formatShortDayMonth(day)}, {startStr}–{endStr}, lịch{' '}
                                    {cal.name}
                                  </span>
                                </button>
                              </div>

                              <div className="flex flex-wrap items-center gap-3 text-xs text-text-muted">
                                <span className="inline-flex items-center gap-1.5 text-text">
                                  <span
                                    aria-hidden="true"
                                    className={cn(
                                      'size-2 shrink-0 rounded-full',
                                      colorClass.swatch,
                                    )}
                                  />
                                  <CalIcon
                                    aria-hidden="true"
                                    className={cn('size-3.5 shrink-0', colorClass.icon)}
                                  />
                                  <span>{cal.name}</span>
                                </span>
                                {event.location && <span>{event.location}</span>}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                  );
                })
              )}
            </div>
          </TabsContent>
        </div>
      </div>

      <Sheet
        open={Boolean(selectedEvent)}
        onOpenChange={(open) => {
          if (!open) setSelectedEventId(null);
        }}
      >
        <SheetContent
          side="right"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            if (pendingHeadingFocusRef.current) {
              pendingHeadingFocusRef.current = false;
              sheetReturnFocusRef.current = null;
              periodHeadingRef.current?.focus();
              return;
            }
            const target = sheetReturnFocusRef.current;
            sheetReturnFocusRef.current = null;
            if (target && document.contains(target)) {
              target.focus();
            }
          }}
        >
          {selectedEvent && selectedCalendar && selectedStart && selectedEnd && (
            <>
              <SheetHeader>
                <SheetTitle>{selectedEvent.title}</SheetTitle>
                <SheetDescription>Chi tiết sự kiện</SheetDescription>
              </SheetHeader>

              <dl className="mt-4 space-y-3 text-sm">
                <div>
                  <dt className="text-text-muted">Thời gian</dt>
                  <dd className="mt-0.5 tabular-nums text-text">
                    {FULL_WEEKDAY_LABEL[selectedStart.getDay()]}, {formatDate(selectedStart)} ·{' '}
                    {formatTime(selectedStart)}–{formatTime(selectedEnd)}
                  </dd>
                </div>

                <div>
                  <dt className="text-text-muted">Lịch</dt>
                  <dd className="mt-0.5 flex items-center gap-1.5 text-text">
                    {(() => {
                      const colorClass = CATEGORY_CLASS[selectedCalendar.color];
                      const CalIcon = selectedCalendar.icon;
                      return (
                        <>
                          <span
                            aria-hidden="true"
                            className={cn('size-2.5 shrink-0 rounded-full', colorClass.swatch)}
                          />
                          <CalIcon
                            aria-hidden="true"
                            className={cn('size-4 shrink-0', colorClass.icon)}
                          />
                          <span>{selectedCalendar.name}</span>
                        </>
                      );
                    })()}
                  </dd>
                </div>

                {selectedEvent.location && (
                  <div>
                    <dt className="text-text-muted">Địa điểm</dt>
                    <dd className="mt-0.5 text-text">{selectedEvent.location}</dd>
                  </div>
                )}

                {selectedEvent.attendees && selectedEvent.attendees.length > 0 && (
                  <div>
                    <dt className="text-text-muted">Người tham gia</dt>
                    <dd className="mt-0.5 text-text">{selectedEvent.attendees.join(', ')}</dd>
                  </div>
                )}

                {selectedEvent.description && (
                  <div>
                    <dt className="text-text-muted">Mô tả</dt>
                    <dd className="mt-0.5 text-text">{selectedEvent.description}</dd>
                  </div>
                )}
              </dl>

              <SheetFooter className="mt-6 border-t border-border pt-4">
                <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
                  <AlertDialogTrigger asChild>
                    <Button variant="danger">
                      <Trash2 aria-hidden="true" className="size-4" />
                      Xóa sự kiện
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent
                    onOpenAutoFocus={(event) => {
                      event.preventDefault();
                      cancelDeleteRef.current?.focus();
                    }}
                    onCloseAutoFocus={(event) => {
                      if (alertDeletingRef.current) {
                        alertDeletingRef.current = false;
                        event.preventDefault();
                        periodHeadingRef.current?.focus();
                      }
                    }}
                  >
                    <AlertDialogHeader>
                      <AlertDialogTitle>Xóa sự kiện {selectedEvent.title}?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Hành động này không thể hoàn tác. Sự kiện sẽ bị xóa khỏi lịch làm việc.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel ref={cancelDeleteRef}>Hủy</AlertDialogCancel>
                      <AlertDialogAction variant="danger" onClick={handleConfirmDelete}>
                        Xóa sự kiện
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>

      {createDialog}
    </Tabs>
  );
}
