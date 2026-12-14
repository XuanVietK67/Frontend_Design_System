'use client';

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Inbox as InboxIcon,
  Maximize2,
  Minimize2,
  RotateCcw,
  Send,
  ShieldAlert,
  StickyNote,
  UserCheck,
  UserRound,
} from 'lucide-react';
import { formatDate, formatDateTime, formatTime } from '@core/lib/format';
import { cn } from '@core/lib/utils';
import { Avatar } from '@core/ui/avatar/avatar';
import { Badge } from '@core/ui/badge/badge';
import { Button } from '@core/ui/button/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@core/ui/dialog/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@core/ui/dropdown-menu/dropdown-menu';
import { EmptyState } from '@core/ui/empty-state/empty-state';
import { IconButton } from '@core/ui/icon-button/icon-button';
import { Skeleton } from '@core/ui/skeleton/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@core/ui/tabs/tabs';
import { Textarea } from '@core/ui/textarea/textarea';
import { toast } from '@core/ui/toast/toast';
import { Tooltip, TooltipContent, TooltipTrigger } from '@core/ui/tooltip/tooltip';
import type { ViewStatus } from '../status';
import {
  CHANNEL_LABEL,
  INBOX_SHORTCUTS,
  INBOX_VIEWPORT_OFFSET,
  STATUS_LABEL,
  adjacentId,
  filterConversations,
  isEditableTarget,
  isSameDay,
  type Conversation,
  type ConversationStatus,
  type InboxCustomer,
} from './inbox-utils';

export type ComposerMode = 'reply' | 'note';
type MobilePane = 'list' | 'conversation' | 'context';

export interface InboxProps {
  conversations: Conversation[];
  customers: InboxCustomer[];
  staffMembers: readonly string[];
  today: Date;
  status: ViewStatus;
  overviewHref: string;
  customerHref: (customerId: string) => string;
  shortcutsOpen?: boolean;
  onShortcutsOpenChange?: (open: boolean) => void;
  onMarkRead?: (conversationId: string) => void;
  onAssign?: (conversationId: string, assignee: string | null) => void;
  onChangeStatus?: (conversationId: string, nextStatus: ConversationStatus) => void;
  onSendMessage?: (conversationId: string, mode: ComposerMode, body: string) => void;
  onConnectChannel?: () => void;
  onRetry?: () => void;
}

const SKELETON_LIST_ITEMS = [0, 1, 2, 3, 4, 5];
const SKELETON_MESSAGES = [0, 1, 2];

function isDesktopXl(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
  return window.matchMedia('(min-width: 80rem)').matches;
}

export function Inbox({
  conversations,
  customers,
  staffMembers,
  today,
  status,
  overviewHref,
  customerHref,
  shortcutsOpen: controlledShortcutsOpen,
  onShortcutsOpenChange,
  onMarkRead,
  onAssign,
  onChangeStatus,
  onSendMessage,
  onConnectChannel,
  onRetry,
}: InboxProps) {
  const [tab, setTab] = useState<ConversationStatus>('open');
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const initialOpen = filterConversations(conversations, 'open');
    return initialOpen[0]?.id ?? conversations[0]?.id ?? null;
  });
  const [pane, setPane] = useState<MobilePane>('list');
  const [composerMode, setComposerMode] = useState<ComposerMode>('reply');
  const [composerText, setComposerText] = useState('');
  const [composerError, setComposerError] = useState<string | null>(null);
  const [composerExpanded, setComposerExpanded] = useState(false);
  const [assignMenuOpen, setAssignMenuOpen] = useState(false);
  const [internalShortcutsOpen, setInternalShortcutsOpen] = useState(false);

  const isShortcutsControlled = controlledShortcutsOpen !== undefined;
  const shortcutsOpen = isShortcutsControlled ? controlledShortcutsOpen : internalShortcutsOpen;

  const composerId = useId();
  const composerErrorId = useId();
  const composerHintId = useId();

  const listRef = useRef<HTMLUListElement | null>(null);
  const itemButtonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const listHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const conversationHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const contextHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const messagesScrollRef = useRef<HTMLDivElement | null>(null);
  const pendingScrollToBottomRef = useRef(false);
  const shortcutsReturnFocusRef = useRef<HTMLElement | null>(null);
  const pendingPaneFocusRef = useRef<'heading' | 'composer' | null>(null);
  const prevShortcutsOpenRef = useRef(shortcutsOpen);

  const customerMap = useMemo(() => {
    const map = new Map<string, InboxCustomer>();
    for (const c of customers) map.set(c.id, c);
    return map;
  }, [customers]);

  const openConversations = useMemo(
    () => filterConversations(conversations, 'open'),
    [conversations],
  );
  const closedConversations = useMemo(
    () => filterConversations(conversations, 'closed'),
    [conversations],
  );
  const visibleConversations = tab === 'open' ? openConversations : closedConversations;
  const visibleIds = useMemo(
    () => visibleConversations.map((c) => c.id),
    [visibleConversations],
  );

  const effectiveSelectedId = useMemo(() => {
    if (selectedId && visibleConversations.some((c) => c.id === selectedId)) {
      return selectedId;
    }
    return visibleConversations[0]?.id ?? null;
  }, [selectedId, visibleConversations]);

  const selectedConversation = useMemo(
    () => visibleConversations.find((c) => c.id === effectiveSelectedId) ?? null,
    [visibleConversations, effectiveSelectedId],
  );

  const selectedCustomer = useMemo(
    () => (selectedConversation ? (customerMap.get(selectedConversation.customerId) ?? null) : null),
    [selectedConversation, customerMap],
  );

  const relatedConversations = useMemo(() => {
    if (!selectedConversation) return [];
    return conversations
      .filter(
        (c) =>
          c.customerId === selectedConversation.customerId && c.id !== selectedConversation.id,
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [conversations, selectedConversation]);

  // Lưu phần tử đang focus khi hộp Phím tắt mở từ nút bên ngoài (toolbar).
  useEffect(() => {
    if (shortcutsOpen && !prevShortcutsOpenRef.current && !shortcutsReturnFocusRef.current) {
      shortcutsReturnFocusRef.current = document.activeElement as HTMLElement | null;
    }
    prevShortcutsOpenRef.current = shortcutsOpen;
  }, [shortcutsOpen]);

  const selectedMessageCount = selectedConversation?.messages.length ?? 0;

  // Cuộn luồng tin xuống cuối sau khi gửi tin mới.
  useEffect(() => {
    if (!pendingScrollToBottomRef.current) return;
    pendingScrollToBottomRef.current = false;
    const el = messagesScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [effectiveSelectedId, selectedMessageCount]);

  // Chuyển focus khi đổi màn trên mobile (< xl).
  useEffect(() => {
    const targetKind = pendingPaneFocusRef.current;
    if (!targetKind) return;
    pendingPaneFocusRef.current = null;

    if (targetKind === 'composer') {
      textareaRef.current?.focus();
      return;
    }

    if (pane === 'list') {
      listHeadingRef.current?.focus();
    } else if (pane === 'conversation') {
      conversationHeadingRef.current?.focus();
    } else if (pane === 'context') {
      contextHeadingRef.current?.focus();
    }
  }, [pane]);

  function setShortcutsOpen(next: boolean) {
    if (next && !shortcutsReturnFocusRef.current) {
      shortcutsReturnFocusRef.current = document.activeElement as HTMLElement | null;
    }
    if (!isShortcutsControlled) {
      setInternalShortcutsOpen(next);
    }
    onShortcutsOpenChange?.(next);
  }

  function selectConversation(conv: Conversation, options?: { openMobilePane?: boolean }) {
    setSelectedId(conv.id);
    setComposerError(null);
    if (conv.unread) {
      onMarkRead?.(conv.id);
    }
    if (options?.openMobilePane && !isDesktopXl()) {
      pendingPaneFocusRef.current = 'heading';
      setPane('conversation');
    }
  }

  function navigatePane(nextPane: MobilePane) {
    pendingPaneFocusRef.current = 'heading';
    setPane(nextPane);
  }

  function handleTabChange(nextValue: string) {
    const nextTab = nextValue as ConversationStatus;
    setTab(nextTab);
    setComposerError(null);
    const nextList = nextTab === 'open' ? openConversations : closedConversations;
    const first = nextList[0] ?? null;
    setSelectedId(first?.id ?? null);
    if (first?.unread) {
      onMarkRead?.(first.id);
    }
  }

  function handleAssignChange(value: string) {
    if (!selectedConversation) return;
    const nextAssignee = value === '' ? null : value;
    onAssign?.(selectedConversation.id, nextAssignee);
    if (nextAssignee) {
      toast.success(`Đã phân công ${selectedConversation.id} cho ${nextAssignee}`);
    } else {
      toast.info(`Đã bỏ phân công ${selectedConversation.id}`);
    }
  }

  function handleToggleStatus(conv: Conversation) {
    const nextStatus: ConversationStatus = conv.status === 'open' ? 'closed' : 'open';
    const currentIndex = visibleConversations.findIndex((c) => c.id === conv.id);
    const remaining = visibleConversations.filter((c) => c.id !== conv.id);
    const fallbackNext = remaining[currentIndex]?.id ?? remaining[currentIndex - 1]?.id ?? null;

    onChangeStatus?.(conv.id, nextStatus);
    setSelectedId(fallbackNext);

    if (nextStatus === 'closed') {
      toast.success(`Đã đóng ${conv.id}`, {
        action: {
          label: 'Hoàn tác',
          onClick: () => {
            onChangeStatus?.(conv.id, 'open');
            setTab('open');
            setSelectedId(conv.id);
          },
        },
      });
    } else {
      toast.success(`Đã mở lại ${conv.id}`, {
        action: {
          label: 'Hoàn tác',
          onClick: () => {
            onChangeStatus?.(conv.id, 'closed');
            setTab('closed');
            setSelectedId(conv.id);
          },
        },
      });
    }
  }

  function submitComposer() {
    if (!selectedConversation) return;
    const trimmed = composerText.trim();
    if (!trimmed) {
      setComposerError('Nhập nội dung trước khi gửi');
      textareaRef.current?.focus();
      return;
    }

    if (onSendMessage) {
      pendingScrollToBottomRef.current = true;
    }
    onSendMessage?.(selectedConversation.id, composerMode, trimmed);
    setComposerText('');
    setComposerError(null);
    toast.success(composerMode === 'reply' ? 'Đã gửi trả lời' : 'Đã lưu ghi chú');
  }

  function handleComposerSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitComposer();
  }

  function handleComposerKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      submitComposer();
    }
  }

  function moveSelection(dir: 1 | -1) {
    const nextId = adjacentId(visibleIds, effectiveSelectedId, dir);
    if (!nextId) return;
    const nextConv = visibleConversations.find((c) => c.id === nextId);
    if (!nextConv) return;
    setSelectedId(nextConv.id);
    setComposerError(null);
    if (nextConv.unread) {
      onMarkRead?.(nextConv.id);
    }
    if (isDesktopXl() || pane === 'list') {
      itemButtonRefs.current.get(nextConv.id)?.focus();
    }
  }

  function focusComposerInMode(mode: ComposerMode) {
    if (!selectedConversation) return;
    setComposerMode(mode);
    setComposerError(null);
    if (!isDesktopXl() && pane !== 'conversation') {
      pendingPaneFocusRef.current = 'composer';
      setPane('conversation');
    } else {
      textareaRef.current?.focus();
    }
  }

  function handleRootKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.nativeEvent.isComposing) return;
    const target = event.target;
    if (!(target instanceof Node) || !event.currentTarget.contains(target)) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (isEditableTarget(target)) return;

    if (event.key === '?') {
      event.preventDefault();
      shortcutsReturnFocusRef.current = document.activeElement as HTMLElement | null;
      setShortcutsOpen(true);
      return;
    }

    if (
      (event.key === 'ArrowDown' || event.key === 'ArrowUp') &&
      listRef.current?.contains(target)
    ) {
      event.preventDefault();
      moveSelection(event.key === 'ArrowDown' ? 1 : -1);
      return;
    }

    if (event.shiftKey) return;

    const key = event.key.toLowerCase();
    if (key === 'j') {
      event.preventDefault();
      moveSelection(1);
    } else if (key === 'k') {
      event.preventDefault();
      moveSelection(-1);
    } else if (key === 'r') {
      if (!selectedConversation) return;
      event.preventDefault();
      focusComposerInMode('reply');
    } else if (key === 'n') {
      if (!selectedConversation) return;
      event.preventDefault();
      focusComposerInMode('note');
    } else if (key === 'a') {
      if (!selectedConversation) return;
      event.preventDefault();
      if (!isDesktopXl() && pane !== 'conversation') {
        setPane('conversation');
      }
      setAssignMenuOpen(true);
    } else if (key === 'e') {
      if (!selectedConversation) return;
      event.preventDefault();
      handleToggleStatus(selectedConversation);
    }
  }

  const shortcutsToolbar = (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Button
        type="button"
        variant="secondary"
        aria-keyshortcuts="?"
        onClick={(event) => {
          shortcutsReturnFocusRef.current = event.currentTarget;
          setShortcutsOpen(true);
        }}
      >
        Phím tắt
        <kbd
          aria-hidden="true"
          className="rounded-sm border border-border bg-surface px-1 py-0.5 font-mono text-xs leading-none text-text-muted"
        >
          ?
        </kbd>
      </Button>
    </div>
  );

  const shortcutsDialog = (
    <Dialog open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
      <DialogContent
        size="sm"
        onCloseAutoFocus={(event) => {
          const target = shortcutsReturnFocusRef.current;
          shortcutsReturnFocusRef.current = null;
          if (target && document.contains(target)) {
            event.preventDefault();
            target.focus();
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>Phím tắt</DialogTitle>
          <DialogDescription>
            Phím tắt chạy khi tiêu điểm đang nằm trong hộp thư và không ở ô nhập liệu.
          </DialogDescription>
        </DialogHeader>
        <dl className="mt-4 divide-y divide-border">
          {INBOX_SHORTCUTS.map((item) => (
            <div key={item.description} className="flex items-center justify-between gap-3 py-2">
              <dt className="text-sm text-text">{item.description}</dt>
              <dd>
                <kbd className="rounded-sm border border-border bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-text">
                  {item.keys}
                </kbd>
              </dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );

  if (status === 'loading') {
    return (
      <div className="space-y-3">
        {shortcutsToolbar}
        <div
          aria-busy="true"
          className="grid min-w-0 grid-cols-1 overflow-hidden rounded-lg border border-border bg-surface-raised xl:grid-cols-12"
        >
          <span className="sr-only">Đang tải hộp thư…</span>
          <div className="space-y-3 border-b border-border p-4 xl:col-span-3 xl:border-r xl:border-b-0">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-control-md w-full" />
            <div className="space-y-2.5 pt-1">
              {SKELETON_LIST_ITEMS.map((item) => (
                <div key={item} className="space-y-1.5 rounded-md border border-border p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3.5 w-12" />
                  </div>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3.5 w-4/5" />
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-4 border-b border-border p-4 xl:col-span-6 xl:border-r xl:border-b-0">
            <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
              <Skeleton className="h-5 w-64" />
              <div className="flex gap-2">
                <Skeleton className="h-control-sm w-28" />
                <Skeleton className="h-control-sm w-28" />
              </div>
            </div>
            <div className="space-y-3">
              {SKELETON_MESSAGES.map((item) => (
                <div key={item} className="space-y-2 rounded-md border border-border p-3">
                  <div className="flex items-center justify-between">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3.5 w-24" />
                  </div>
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              ))}
            </div>
            <Skeleton className="h-24 w-full" />
          </div>
          <div className="space-y-4 p-4 xl:col-span-3">
            <Skeleton className="h-5 w-40" />
            <div className="flex items-center gap-3">
              <Skeleton className="size-10 rounded-full" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3.5 w-24" />
              </div>
            </div>
            <div className="space-y-2.5 pt-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          </div>
        </div>
        {shortcutsDialog}
      </div>
    );
  }

  if (status === 'empty' || (status === 'ready' && conversations.length === 0)) {
    return (
      <div className="space-y-3">
        {shortcutsToolbar}
        <EmptyState
          icon={<InboxIcon aria-hidden="true" />}
          title="Chưa có hội thoại"
          description="Hội thoại mới từ email, chat và biểu mẫu sẽ hiện ở đây."
          action={
            <Button variant="primary" onClick={() => onConnectChannel?.()}>
              Kết nối kênh
            </Button>
          }
        />
        {shortcutsDialog}
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="space-y-3">
        {shortcutsToolbar}
        <EmptyState
          icon={<AlertCircle aria-hidden="true" />}
          title="Không tải được hộp thư."
          description="Đã xảy ra sự cố khi tải danh sách hội thoại. Vui lòng thử lại."
          action={
            <Button variant="primary" onClick={() => onRetry?.()}>
              Thử lại
            </Button>
          }
        />
        {shortcutsDialog}
      </div>
    );
  }

  if (status === 'forbidden') {
    return (
      <div className="space-y-3">
        {shortcutsToolbar}
        <EmptyState
          icon={<ShieldAlert aria-hidden="true" />}
          title="Bạn không có quyền xem hộp thư"
          description="Liên hệ quản trị viên để được cấp quyền."
          action={
            <Button variant="secondary" asChild>
              <a href={overviewHref}>Về tổng quan</a>
            </Button>
          }
        />
        {shortcutsDialog}
      </div>
    );
  }

  const composerDescribedBy =
    [composerError ? composerErrorId : null, composerMode === 'note' ? composerHintId : null]
      .filter(Boolean)
      .join(' ') || undefined;

  const inboxStyle = {
    '--inbox-h': `calc(100dvh - var(--ds-header-h) - ${INBOX_VIEWPORT_OFFSET})`,
  } as CSSProperties;

  return (
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div onKeyDown={handleRootKeyDown} className="space-y-3">
      {shortcutsToolbar}
      <div
        style={inboxStyle}
        className="grid min-w-0 grid-cols-1 overflow-hidden rounded-lg border border-border bg-surface-raised xl:h-(--inbox-h) xl:grid-cols-12"
      >
        {/* Cột 1: Danh sách hội thoại */}
        <section
          className={cn(
            'min-h-0 min-w-0 flex-col xl:col-span-3 xl:border-r xl:border-border',
            pane === 'list' ? 'flex' : 'hidden xl:flex',
          )}
        >
          <Tabs
            value={tab}
            onValueChange={handleTabChange}
            className="min-h-0 flex-1 gap-0"
          >
            <div className="shrink-0 space-y-3 border-b border-border p-3">
              <h2
                ref={listHeadingRef}
                tabIndex={-1}
                className="rounded-sm text-base font-semibold text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                Danh sách hội thoại
              </h2>
              <TabsList variant="segmented" aria-label="Lọc hội thoại" className="w-full">
                <TabsTrigger value="open" className="flex-1">
                  Đang mở ({openConversations.length})
                </TabsTrigger>
                <TabsTrigger value="closed" className="flex-1">
                  Đã đóng ({closedConversations.length})
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent
              value={tab}
              className="min-h-0 flex-1 overflow-y-auto rounded-none focus-visible:-outline-offset-2"
            >
          {visibleConversations.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-text-muted">
              {tab === 'open'
                ? 'Không có hội thoại đang mở'
                : 'Không có hội thoại đã đóng'}
            </p>
          ) : (
            <ul ref={listRef} className="divide-y divide-border">
              {visibleConversations.map((conv) => {
                const customer = customerMap.get(conv.customerId);
                const lastMessage = conv.messages[conv.messages.length - 1];
                const isSelected = conv.id === effectiveSelectedId;
                const timeLabel = isSameDay(conv.updatedAt, today)
                  ? formatTime(conv.updatedAt)
                  : formatDate(conv.updatedAt);

                return (
                  <li key={conv.id}>
                    <button
                      ref={(node) => {
                        if (node) itemButtonRefs.current.set(conv.id, node);
                        else itemButtonRefs.current.delete(conv.id);
                      }}
                      type="button"
                      aria-current={isSelected ? 'true' : undefined}
                      onClick={() => selectConversation(conv, { openMobilePane: true })}
                      className={cn(
                        'block w-full cursor-pointer space-y-1 px-3 py-3 text-left transition-colors duration-(--ds-duration-fast) ease-standard',
                        'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring',
                        isSelected ? 'bg-surface-selected' : 'hover:bg-surface-hover',
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            'truncate text-sm text-text',
                            conv.unread ? 'font-semibold' : 'font-medium',
                          )}
                        >
                          {customer?.name ?? conv.customerId}
                        </span>
                        <span
                          className={cn(
                            'shrink-0 text-xs tabular-nums',
                            isSelected ? 'text-text' : 'text-text-muted',
                          )}
                        >
                          {timeLabel}
                        </span>
                      </div>
                      <p
                        className={cn(
                          'truncate text-sm text-text',
                          conv.unread ? 'font-semibold' : 'font-normal',
                        )}
                      >
                        {conv.subject}
                      </p>
                      {lastMessage && (
                        <p
                          className={cn(
                            'line-clamp-1 text-xs',
                            isSelected ? 'text-text' : 'text-text-muted',
                          )}
                        >
                          {lastMessage.body}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span
                          className={cn(
                            'text-xs',
                            isSelected ? 'text-text' : 'text-text-muted',
                          )}
                        >
                          {CHANNEL_LABEL[conv.channel]}
                        </span>
                        {conv.unread && (
                          <Badge variant="info">
                            Chưa đọc
                          </Badge>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
            </TabsContent>
          </Tabs>
        </section>

      {/* Cột 2: Nội dung hội thoại & khung soạn */}
      <section
        className={cn(
          'min-h-0 min-w-0 flex-col xl:col-span-6 xl:border-r xl:border-border',
          pane === 'conversation' ? 'flex' : 'hidden xl:flex',
        )}
      >
        {/* Thanh điều hướng phụ dưới xl */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-surface-muted px-3 py-2 xl:hidden">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigatePane('list')}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Quay lại danh sách
          </Button>
          {selectedCustomer && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigatePane('context')}
            >
              <UserRound aria-hidden="true" className="size-4" />
              Ngữ cảnh khách hàng
            </Button>
          )}
        </div>

        {selectedConversation ? (
          <>
            <header className="shrink-0 space-y-2.5 border-b border-border p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <h2
                    ref={conversationHeadingRef}
                    tabIndex={-1}
                    className="rounded-sm text-base font-semibold text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                    {selectedConversation.subject}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted">
                    <span className="font-mono text-text">{selectedConversation.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedCustomer?.name ?? selectedConversation.customerId}</span>
                    <span aria-hidden="true">·</span>
                    <span>{CHANNEL_LABEL[selectedConversation.channel]}</span>
                    <Badge
                      variant={selectedConversation.status === 'open' ? 'info' : 'neutral'}
                    >
                      {STATUS_LABEL[selectedConversation.status]}
                    </Badge>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <DropdownMenu open={assignMenuOpen} onOpenChange={setAssignMenuOpen}>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="sm" aria-keyshortcuts="A">
                        <UserCheck aria-hidden="true" className="size-4" />
                        <span>
                          Phân công: {selectedConversation.assignee ?? 'Chưa phân công'}
                        </span>
                        <ChevronDown aria-hidden="true" className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Chọn người phụ trách</DropdownMenuLabel>
                      <DropdownMenuRadioGroup
                        value={selectedConversation.assignee ?? ''}
                        onValueChange={handleAssignChange}
                      >
                        {staffMembers.map((member) => (
                          <DropdownMenuRadioItem key={member} value={member}>
                            {member}
                          </DropdownMenuRadioItem>
                        ))}
                        <DropdownMenuSeparator />
                        <DropdownMenuRadioItem value="">Chưa phân công</DropdownMenuRadioItem>
                      </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Button
                    variant="secondary"
                    size="sm"
                    aria-keyshortcuts="E"
                    onClick={() => handleToggleStatus(selectedConversation)}
                  >
                    {selectedConversation.status === 'open' ? (
                      <>
                        <CheckCircle2 aria-hidden="true" className="size-4" />
                        Đóng hội thoại
                      </>
                    ) : (
                      <>
                        <RotateCcw aria-hidden="true" className="size-4" />
                        Mở lại hội thoại
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </header>

            <div
              ref={messagesScrollRef}
              role="region"
              aria-label="Nội dung hội thoại"
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
              tabIndex={0}
              className="min-h-0 flex-1 overflow-y-auto p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus-ring"
            >
              <ol className="space-y-3">
                {selectedConversation.messages.map((msg) => {
                  const isNote = msg.kind === 'note';
                  const isAgent = msg.kind === 'agent';

                  return (
                    <li
                      key={msg.id}
                      className={cn(
                        'rounded-lg border p-3 text-sm',
                        isNote
                          ? 'border-status-warning bg-status-warning-surface text-text'
                          : isAgent
                            ? 'border-border bg-surface-muted text-text'
                            : 'border-border bg-surface text-text',
                      )}
                    >
                      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-text">{msg.author}</span>
                          {isNote && (
                            <Badge variant="warning">
                              <StickyNote aria-hidden="true" className="size-3" />
                              Ghi chú nội bộ
                            </Badge>
                          )}
                        </div>
                        <time
                          dateTime={msg.sentAt}
                          className={cn(
                            'text-xs tabular-nums',
                            isNote ? 'text-text' : 'text-text-muted',
                          )}
                        >
                          {formatDateTime(msg.sentAt)}
                        </time>
                      </div>
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-text">
                        {msg.body}
                      </p>
                    </li>
                  );
                })}
              </ol>
            </div>

            <form
              onSubmit={handleComposerSubmit}
              noValidate
              className={cn(
                'shrink-0 border-t border-border p-4 transition-colors duration-(--ds-duration-fast) ease-standard',
                composerMode === 'note' ? 'bg-status-warning-surface' : 'bg-surface-raised',
              )}
            >
              <Tabs
                value={composerMode}
                onValueChange={(value) => {
                  setComposerMode(value as ComposerMode);
                  setComposerError(null);
                }}
                className="gap-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <TabsList variant="segmented" aria-label="Loại tin">
                    <TabsTrigger value="reply">Trả lời</TabsTrigger>
                    <TabsTrigger value="note">Ghi chú nội bộ</TabsTrigger>
                  </TabsList>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <IconButton
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={
                          composerExpanded ? 'Thu gọn khung soạn' : 'Mở rộng khung soạn'
                        }
                        aria-expanded={composerExpanded}
                        onClick={() => setComposerExpanded((prev) => !prev)}
                      >
                        {composerExpanded ? (
                          <Minimize2 aria-hidden="true" className="size-4" />
                        ) : (
                          <Maximize2 aria-hidden="true" className="size-4" />
                        )}
                      </IconButton>
                    </TooltipTrigger>
                    <TooltipContent>
                      {composerExpanded ? 'Thu gọn khung soạn' : 'Mở rộng khung soạn'}
                    </TooltipContent>
                  </Tooltip>
                </div>

                <TabsContent value={composerMode} className="space-y-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor={composerId}
                      className="block text-sm font-medium text-text"
                    >
                      {composerMode === 'reply' ? 'Nội dung trả lời' : 'Nội dung ghi chú'}
                    </label>
                    <Textarea
                      ref={textareaRef}
                      id={composerId}
                      rows={composerExpanded ? 10 : 2}
                      value={composerText}
                      onChange={(event) => {
                        setComposerText(event.target.value);
                        if (composerError && event.target.value.trim()) {
                          setComposerError(null);
                        }
                      }}
                      onKeyDown={handleComposerKeyDown}
                      aria-invalid={composerError ? true : undefined}
                      aria-describedby={composerDescribedBy}
                      placeholder={
                        composerMode === 'reply'
                          ? 'Nhập phản hồi gửi tới khách hàng…'
                          : 'Ghi chú để đồng nghiệp nắm thêm ngữ cảnh…'
                      }
                      className={cn(composerExpanded ? 'min-h-64' : 'min-h-16')}
                    />
                    {composerError && (
                      <p id={composerErrorId} role="alert" className="text-xs text-status-danger">
                        {composerError}
                      </p>
                    )}
                    {composerMode === 'note' && (
                      <p id={composerHintId} className="text-xs text-text">
                        Chỉ người trong nhóm thấy ghi chú này
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={cn(
                        'text-xs',
                        composerMode === 'note' ? 'text-text' : 'text-text-muted',
                      )}
                    >
                      Nhấn Ctrl/⌘ + Enter để gửi nhanh
                    </span>
                    <Button
                      type="submit"
                      variant="primary"
                      aria-keyshortcuts="Control+Enter Meta+Enter"
                    >
                      <Send aria-hidden="true" className="size-4" />
                      {composerMode === 'reply' ? 'Gửi trả lời' : 'Lưu ghi chú'}
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </form>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <h2
              ref={conversationHeadingRef}
              tabIndex={-1}
              className="text-base font-semibold text-text"
            >
              Chưa chọn hội thoại
            </h2>
            <p className="mt-1 text-sm text-text-muted">
              Chọn một hội thoại trong danh sách để xem nội dung và phản hồi.
            </p>
          </div>
        )}
      </section>

      {/* Cột 3: Ngữ cảnh khách hàng */}
      <section
        className={cn(
          'min-h-0 min-w-0 flex-col xl:col-span-3',
          pane === 'context' ? 'flex' : 'hidden xl:flex',
        )}
      >
        <div className="flex shrink-0 items-center border-b border-border bg-surface-muted px-3 py-2 xl:hidden">
          <Button variant="ghost" size="sm" onClick={() => navigatePane('conversation')}>
            <ArrowLeft aria-hidden="true" className="size-4" />
            Quay lại hội thoại
          </Button>
        </div>

        <div className="shrink-0 border-b border-border p-4">
          <h2
            ref={contextHeadingRef}
            tabIndex={-1}
            className="rounded-sm text-base font-semibold text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            Ngữ cảnh khách hàng
          </h2>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
          {selectedCustomer ? (
            <>
              <div className="flex items-center gap-3">
                <Avatar name={selectedCustomer.name} size="lg" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-text">
                    {selectedCustomer.name}
                  </p>
                  <p className="truncate text-xs text-text-muted">
                    {selectedCustomer.company}
                  </p>
                </div>
              </div>

              <dl className="space-y-2.5 text-sm">
                <div>
                  <dt className="text-xs text-text-muted">Công ty</dt>
                  <dd className="text-text">{selectedCustomer.company}</dd>
                </div>
                <div>
                  <dt className="text-xs text-text-muted">Email</dt>
                  <dd className="break-all text-text">{selectedCustomer.email}</dd>
                </div>
                <div>
                  <dt className="text-xs text-text-muted">Số điện thoại</dt>
                  <dd className="tabular-nums text-text">{selectedCustomer.phone}</dd>
                </div>
                <div>
                  <dt className="text-xs text-text-muted">Khách hàng từ</dt>
                  <dd className="tabular-nums text-text">
                    {formatDate(selectedCustomer.since)}
                  </dd>
                </div>
              </dl>

              {selectedCustomer.tags.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-medium text-text-muted">Nhãn</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCustomer.tags.map((tag) => (
                      <Badge key={tag} variant="neutral">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h3 className="text-xs font-medium text-text-muted">Hội thoại gần đây</h3>
                {relatedConversations.length === 0 ? (
                  <p className="text-xs text-text-muted">Không có hội thoại khác</p>
                ) : (
                  <ul className="space-y-1.5">
                    {relatedConversations.map((conv) => (
                      <li key={conv.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setTab(conv.status);
                            selectConversation(conv, { openMobilePane: true });
                          }}
                          className={cn(
                            'block w-full cursor-pointer rounded-md border border-border bg-surface p-2 text-left transition-colors duration-(--ds-duration-fast) ease-standard hover:bg-surface-hover',
                            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring',
                          )}
                        >
                          <p className="truncate text-xs font-medium text-text">
                            {conv.subject}
                          </p>
                          <p className="mt-0.5 text-xs text-text-muted tabular-nums">
                            {conv.id} · {STATUS_LABEL[conv.status]} ·{' '}
                            {formatDate(conv.updatedAt)}
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="pt-1">
                <Button variant="outline" size="sm" asChild className="w-full">
                  <a href={customerHref(selectedCustomer.id)}>
                    Mở hồ sơ khách hàng
                    <ExternalLink aria-hidden="true" className="size-4" />
                  </a>
                </Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-text-muted">
              Chọn một hội thoại để xem thông tin khách hàng.
            </p>
          )}
        </div>
      </section>

      </div>

      {shortcutsDialog}
    </div>
  );
}
