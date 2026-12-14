import { parseLocalDate } from '@core/lib/format';

export type InboxChannel = 'email' | 'chat' | 'form';
export type ConversationStatus = 'open' | 'closed';
export type MessageKind = 'customer' | 'agent' | 'note';

export interface Message {
  id: string;
  kind: MessageKind;
  author: string;
  body: string;
  sentAt: string;
}

export interface Conversation {
  id: string;
  subject: string;
  customerId: string;
  channel: InboxChannel;
  status: ConversationStatus;
  assignee: string | null;
  unread: boolean;
  updatedAt: string;
  messages: Message[];
}

export interface InboxCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  since: string;
  tags: string[];
}

export interface InboxShortcutItem {
  keys: string;
  description: string;
}

export const CHANNEL_LABEL: Record<InboxChannel, string> = {
  email: 'Email',
  chat: 'Chat',
  form: 'Biểu mẫu',
};

export const STATUS_LABEL: Record<ConversationStatus, string> = {
  open: 'Đang mở',
  closed: 'Đã đóng',
};

/** Khoảng trừ cho đệm vùng nội dung, thanh tiêu đề và thanh công cụ hộp thư khi khóa chiều cao 3 cột ở xl. */
export const INBOX_VIEWPORT_OFFSET = '9.5rem';

export const INBOX_SHORTCUTS: readonly InboxShortcutItem[] = [
  { keys: 'J hoặc ↓', description: 'Hội thoại sau' },
  { keys: 'K hoặc ↑', description: 'Hội thoại trước' },
  { keys: 'R', description: 'Trả lời' },
  { keys: 'N', description: 'Ghi chú nội bộ' },
  { keys: 'A', description: 'Phân công' },
  { keys: 'E', description: 'Đóng hội thoại' },
  { keys: 'Ctrl/⌘ + Enter', description: 'Gửi' },
  { keys: '?', description: 'Mở bảng phím tắt' },
];

const NON_EDITABLE_INPUT_TYPES = new Set(['checkbox', 'radio', 'button', 'submit', 'reset']);

/** Kiểm tra hai thời điểm có cùng ngày lịch theo giờ địa phương hay không. */
export function isSameDay(isoOrDate: string | Date, today: Date): boolean {
  const d = parseLocalDate(isoOrDate);
  return (
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate()
  );
}

/** Lọc hội thoại theo tab trạng thái và sắp xếp mới nhất lên đầu, không đổi mảng đầu vào. */
export function filterConversations(
  list: readonly Conversation[],
  tab: ConversationStatus,
): Conversation[] {
  return list
    .filter((item) => item.status === tab)
    .sort((a, b) => parseLocalDate(b.updatedAt).getTime() - parseLocalDate(a.updatedAt).getTime());
}

/** Trả về id kề theo chiều dir (1 hoặc -1); dừng ở đầu/cuối; id lạ trả phần tử đầu. */
export function adjacentId(
  ids: readonly string[],
  currentId: string | null,
  dir: 1 | -1,
): string | null {
  if (ids.length === 0) return null;
  if (currentId === null) return ids[0];
  const index = ids.indexOf(currentId);
  if (index === -1) return ids[0];
  const nextIndex = index + dir;
  if (nextIndex < 0 || nextIndex >= ids.length) return currentId;
  return ids[nextIndex];
}

/** Xác định đích sự kiện có phải ô nhập liệu hay không (đọc thuộc tính contenteditable). */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as Element;
  if (typeof el.tagName !== 'string') return false;
  const tag = el.tagName.toLowerCase();

  if (tag === 'textarea' || tag === 'select') return true;
  if (tag === 'input') {
    const type = ((el as HTMLInputElement).type || 'text').toLowerCase();
    return !NON_EDITABLE_INPUT_TYPES.has(type);
  }

  if (typeof el.closest === 'function') {
    const editableAncestor = el.closest('[contenteditable]');
    if (editableAncestor) {
      const attr = editableAncestor.getAttribute('contenteditable');
      if (attr !== null && attr.toLowerCase() !== 'false') return true;
    }
  }

  return false;
}
