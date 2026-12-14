import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = path.resolve(import.meta.dirname, '..');

// Danh sách cố định, đọc từng file theo tiêu chí của brief: file không-demo, không-test
// cần directive khi gọi hook, dùng createContext, import radix-ui|sonner|cmdk|recharts,
// có handler JSX nội tuyến, hoặc re-export từ file client.
const NEEDS_DIRECTIVE = [
  'core/ui/carousel/carousel.tsx',
  'core/ui/chip/chip.tsx',
  'core/ui/date-picker/date-picker.tsx',
  'core/ui/date-picker/date-range-picker.tsx',
  'core/ui/image-card/image-card.tsx',
  'core/ui/progress/progress.tsx',
  'core/ui/quantity-picker/quantity-picker.tsx',
  'core/ui/rating/rating-input.tsx',
  'core/ui/avatar/avatar.tsx',
  'core/ui/button/button.tsx',
  'core/ui/checkbox/checkbox.tsx',
  'core/ui/combobox/combobox.tsx',
  'core/ui/command/command.tsx',
  'core/ui/dialog/alert-dialog.tsx',
  'core/ui/dialog/dialog.tsx',
  'core/ui/dropdown-menu/dropdown-menu.tsx',
  'core/ui/field/field.tsx',
  'core/ui/pagination/pagination.tsx',
  'core/ui/radio/radio.tsx',
  'core/ui/select/select.tsx',
  'core/ui/sheet/sheet.tsx',
  'core/ui/switch/switch.tsx',
  'core/ui/tabs/tabs.tsx',
  'core/ui/toast/toast.ts',
  'core/ui/toast/toaster.tsx',
  'core/ui/tooltip/tooltip.tsx',
  'systems/workspace/patterns/app-shell/app-shell.tsx',
  'systems/workspace/patterns/approval/approval-detail.tsx',
  'systems/workspace/patterns/approval/approval-queue.tsx',
  'systems/workspace/patterns/calendar/calendar.tsx',
  'systems/workspace/patterns/inbox/inbox.tsx',
  'systems/workspace/patterns/record/record-detail.tsx',
  'systems/workspace/patterns/record/record-list.tsx',
  'systems/workspace/patterns/task/task-detail.tsx',
  'systems/workspace/patterns/task/task-list.tsx',
  'systems/workspace/patterns/transaction/revenue-chart.tsx',
  'systems/workspace/patterns/transaction/transaction-detail.tsx',
  'systems/workspace/patterns/transaction/transaction-overview.tsx',
];

const DEMO = /(^|[.-])demo([.-]|$)/;
const TEST = /\.test\./;

function walk(dir: string): string[] {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(abs, { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) out.push(...walk(rel));
    else if (/\.tsx?$/.test(entry.name) && !DEMO.test(entry.name) && !TEST.test(entry.name)) out.push(rel);
  }
  return out;
}

function candidates(): string[] {
  const patternDirs = fs
    .readdirSync(path.join(root, 'systems'), { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => `systems/${e.name}/patterns`);
  return [...walk('core/ui'), ...patternDirs.flatMap(walk), ...walk('core/lib')].sort();
}

// Câu lệnh đầu tiên của file (bỏ dòng trống và comment đứng đầu) là 'use client'.
function hasDirective(rel: string): boolean {
  const text = fs.readFileSync(path.join(root, rel), 'utf8');
  const stripped = text.replace(/^(?:\s+|\/\/[^\n]*\n?|\/\*[\s\S]*?\*\/)*/, '');
  return /^(['"])use client\1;?/.test(stripped);
}

describe('"use client"', () => {
  it('danh sách cố định có 38 file và đều tồn tại', () => {
    expect(NEEDS_DIRECTIVE).toHaveLength(38);
    for (const rel of NEEDS_DIRECTIVE) expect(fs.existsSync(path.join(root, rel)), rel).toBe(true);
  });

  for (const rel of NEEDS_DIRECTIVE) {
    it(`${rel}: có 'use client' là câu lệnh đầu`, () => {
      expect(hasDirective(rel)).toBe(true);
    });
  }

  it('mọi file .ts/.tsx không-demo, không-test ngoài danh sách không có directive', () => {
    // calendar.tsx bọc react-day-picker (thư viện tự có directive): có hay không đều được.
    const OPTIONAL = ['core/ui/date-picker/calendar.tsx'];
    const others = candidates().filter((rel) => !NEEDS_DIRECTIVE.includes(rel) && !OPTIONAL.includes(rel));
    expect(others.length).toBeGreaterThan(20);
    const offenders = others.filter((rel) => hasDirective(rel));
    expect(offenders).toEqual([]);
  });

  it('core/lib không có file nào có directive', () => {
    const libs = walk('core/lib');
    expect(libs.length).toBeGreaterThan(0);
    expect(libs.filter(hasDirective)).toEqual([]);
  });

  it('tabs-variants.ts: không directive, không còn createContext', () => {
    const rel = 'core/ui/tabs/tabs-variants.ts';
    expect(hasDirective(rel)).toBe(false);
    expect(fs.readFileSync(path.join(root, rel), 'utf8')).not.toContain('createContext');
  });

  it('TabsVariantContext nằm trong tabs.tsx', () => {
    const text = fs.readFileSync(path.join(root, 'core/ui/tabs/tabs.tsx'), 'utf8');
    expect(text).toContain('createContext');
    expect(text).toContain('TabsVariantContext');
  });

  it('status.ts (pattern) có mặt, không directive, export ViewStatus', () => {
    const rel = 'systems/workspace/patterns/status.ts';
    expect(fs.existsSync(path.join(root, rel))).toBe(true);
    expect(hasDirective(rel)).toBe(false);
    expect(fs.readFileSync(path.join(root, rel), 'utf8')).toMatch(/export type ViewStatus\b/);
  });

  it('file dữ liệu demo đổi tên thành demo-data.ts', () => {
    for (const p of ['record', 'task', 'transaction']) {
      expect(fs.existsSync(path.join(root, `systems/workspace/patterns/${p}/demo-data.ts`)), p).toBe(true);
      expect(fs.existsSync(path.join(root, `systems/workspace/patterns/${p}/data.ts`)), p).toBe(false);
    }
  });
});
