// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { adjacentId, CHANNEL_LABEL, filterConversations, isEditableTarget, type Conversation } from './inbox-utils';

const conv = (id: string, status: 'open' | 'closed', updatedAt: string) =>
  ({ id, subject: `Chủ đề ${id}`, customerId: 'K-1', channel: 'email', status, assignee: null, unread: false, updatedAt, messages: [] }) as Conversation;

describe('filterConversations', () => {
  const list = [
    conv('HT-1', 'open', '2026-12-10T09:00:00'),
    conv('HT-2', 'closed', '2026-12-12T09:00:00'),
    conv('HT-3', 'open', '2026-12-14T08:00:00'),
    conv('HT-4', 'open', '2026-12-11T09:00:00'),
    conv('HT-5', 'closed', '2026-12-13T09:00:00'),
  ];

  it('tab open: chỉ hội thoại mở, mới nhất trước', () => {
    expect(filterConversations(list, 'open').map((c) => c.id)).toEqual(['HT-3', 'HT-4', 'HT-1']);
  });

  it('tab closed: chỉ hội thoại đã đóng, mới nhất trước', () => {
    expect(filterConversations(list, 'closed').map((c) => c.id)).toEqual(['HT-5', 'HT-2']);
  });

  it('không đổi mảng vào', () => {
    const ids = list.map((c) => c.id);
    filterConversations(list, 'open');
    expect(list.map((c) => c.id)).toEqual(ids);
  });

  it('danh sách rỗng → []', () => {
    expect(filterConversations([], 'open')).toEqual([]);
  });
});

describe('adjacentId', () => {
  const ids = ['a', 'b', 'c'];

  it('ở giữa: tiến và lùi', () => {
    expect(adjacentId(ids, 'b', 1)).toBe('c');
    expect(adjacentId(ids, 'b', -1)).toBe('a');
  });

  it('dừng ở đầu và cuối (trả lại currentId)', () => {
    expect(adjacentId(ids, 'a', -1)).toBe('a');
    expect(adjacentId(ids, 'c', 1)).toBe('c');
  });

  it('id lạ → phần tử đầu; mảng rỗng → null', () => {
    expect(adjacentId(ids, 'zzz', 1)).toBe('a');
    expect(adjacentId(ids, 'zzz', -1)).toBe('a');
    expect(adjacentId([], 'zzz', 1)).toBeNull();
  });
});

describe('isEditableTarget', () => {
  const input = (type: string) => {
    const el = document.createElement('input');
    el.type = type;
    return el;
  };

  it('input text, email → true', () => {
    expect(isEditableTarget(input('text'))).toBe(true);
    expect(isEditableTarget(input('email'))).toBe(true);
  });

  it('input checkbox, radio, button, submit, reset → false', () => {
    for (const t of ['checkbox', 'radio', 'button', 'submit', 'reset']) expect(isEditableTarget(input(t)), t).toBe(false);
  });

  it('textarea, select → true', () => {
    expect(isEditableTarget(document.createElement('textarea'))).toBe(true);
    expect(isEditableTarget(document.createElement('select'))).toBe(true);
  });

  it('phần tử contenteditable → true', () => {
    const el = document.createElement('div');
    el.setAttribute('contenteditable', 'true');
    expect(isEditableTarget(el)).toBe(true);
  });

  it('button, div thường, null → false', () => {
    expect(isEditableTarget(document.createElement('button'))).toBe(false);
    expect(isEditableTarget(document.createElement('div'))).toBe(false);
    expect(isEditableTarget(null)).toBe(false);
  });
});

describe('CHANNEL_LABEL', () => {
  it('nhãn kênh', () => {
    expect(CHANNEL_LABEL).toEqual({ email: 'Email', chat: 'Chat', form: 'Biểu mẫu' });
  });
});
