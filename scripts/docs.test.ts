import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

type Contract = {
  tokens: { name: string; group: string; themed: boolean }[];
  pairs: { fg: string; bg: string; min: number }[];
};

const root = path.resolve(import.meta.dirname, '..');
const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');
const short = (token: string) => token.replace(/^`?--ds-/, '').replace(/`$/, '');

async function loadContract(): Promise<Contract> {
  const { parseContract } = await import('./contract.mjs');
  return parseContract(read('core/tokens/contract.md')) as Contract;
}

const RULE_CODES = [
  '01', '02', '03', '04', '05',
  '10', '11', '12', '13', '14',
  '20', '21', '22', '23',
  '30', '31', '32', '33', '34', '35',
  '40', '41',
  '50', '51', '52', '53',
  '60', '61', '62',
].map((n) => `DS-CORE-${n}`);

// Dòng định nghĩa quy tắc: bắt đầu (sau dấu list hoặc bảng) bằng mã DS-CORE-xx.
const RULE_LINE = /^\s*(?:[-*+]\s+|\|\s*)?(?:\*\*|`)?(DS-CORE-\d{2})\b/;

describe('core/RULES.md', () => {
  // Đọc trễ: thiếu RULES.md thì từng test đỏ riêng.
  const load = () => {
    const lines = read('core/RULES.md').split('\n');
    const ruleLines = lines.filter((l) => RULE_LINE.test(l));
    const codes = ruleLines.map((l) => l.match(RULE_LINE)![1]);
    return { lines, ruleLines, codes };
  };

  it('không quá 150 dòng', () => {
    const { lines } = load();
    const count = lines.at(-1) === '' ? lines.length - 1 : lines.length;
    expect(count).toBeLessThanOrEqual(150);
  });

  it('có đủ mọi mã DS-CORE trong plan', () => {
    const { codes } = load();
    for (const code of RULE_CODES) expect(codes, `thiếu ${code}`).toContain(code);
  });

  it('không có mã trùng và không có mã ngoài danh sách', () => {
    const { codes } = load();
    expect(new Set(codes).size).toBe(codes.length);
    for (const code of codes) expect(RULE_CODES, `mã lạ ${code}`).toContain(code);
  });

  it('mỗi dòng quy tắc có "Kiểm bằng:" kèm check-ds, e2e, lint hoặc review', () => {
    const { ruleLines } = load();
    expect(ruleLines.length).toBeGreaterThan(0);
    for (const line of ruleLines) {
      expect(line, line).toMatch(/Kiểm bằng:[^\n]*\b(check-ds|e2e|lint|review)\b/);
    }
  });
});

describe('parseContract(core/tokens/contract.md)', () => {
  const COLOR_TOKENS = [
    'surface', 'surface-raised', 'surface-muted', 'surface-hover', 'surface-selected', 'surface-inverse',
    'text', 'text-muted', 'text-link', 'text-inverse',
    'border', 'border-strong', 'focus-ring', 'overlay',
    'action-primary', 'action-primary-hover', 'action-primary-text',
    'action-secondary', 'action-secondary-hover', 'action-secondary-text',
    'action-danger', 'action-danger-hover', 'action-danger-text',
    'status-success', 'status-success-surface',
    'status-warning', 'status-warning-surface',
    'status-danger', 'status-danger-surface',
    'status-info', 'status-info-surface',
  ];
  const SIZES = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl'];
  const OTHER_TOKENS: Record<string, string[]> = {
    type: ['font-sans', 'font-mono', ...SIZES.map((k) => `font-size-${k}`), ...SIZES.map((k) => `leading-${k}`)],
    spacing: ['spacing'],
    radius: ['sm', 'md', 'lg', 'xl'].map((k) => `radius-${k}`),
    shadow: ['sm', 'md', 'lg'].map((k) => `shadow-${k}`),
    motion: ['duration-fast', 'duration-normal', 'ease-standard'],
    density: ['control-h-sm', 'control-h-md', 'control-h-lg', 'row-h'],
    layout: ['content-max-w', 'header-h', 'sidebar-w'],
  };

  const STATUS = ['success', 'warning', 'danger', 'info'];
  const PAIRS_4_5: [string, string][] = [
    ...['surface', 'surface-raised', 'surface-muted', 'surface-hover', 'surface-selected'].map((bg): [string, string] => ['text', bg]),
    ...['surface', 'surface-raised', 'surface-muted', 'surface-hover'].map((bg): [string, string] => ['text-muted', bg]),
    ...['surface', 'surface-raised', 'surface-muted'].map((bg): [string, string] => ['text-link', bg]),
    ['text-inverse', 'surface-inverse'],
    ['action-primary-text', 'action-primary'],
    ['action-primary-text', 'action-primary-hover'],
    ['action-secondary-text', 'action-secondary'],
    ['action-secondary-text', 'action-secondary-hover'],
    ['action-danger-text', 'action-danger'],
    ['action-danger-text', 'action-danger-hover'],
    ...STATUS.flatMap((x): [string, string][] => [
      [`status-${x}`, 'surface'],
      [`status-${x}`, 'surface-raised'],
      [`status-${x}`, `status-${x}-surface`],
      ['text', `status-${x}-surface`],
    ]),
  ];
  const PAIRS_3: [string, string][] = [
    ...['surface', 'surface-raised', 'surface-muted'].map((bg): [string, string] => ['border-strong', bg]),
    ...['surface', 'surface-raised', 'surface-muted'].map((bg): [string, string] => ['focus-ring', bg]),
    ['action-primary', 'surface'],
  ];

  it('có đủ 31 token color, theo theme = có', async () => {
    const { tokens } = await loadContract();
    for (const name of COLOR_TOKENS) {
      const t = tokens.find((x) => short(x.name) === name);
      expect(t, `thiếu token ${name}`).toBeTruthy();
      expect(t!.group).toBe('color');
      expect(t!.themed, `${name} phải theo theme`).toBe(true);
    }
  });

  it('có đủ token type, spacing, radius, shadow, motion, density, layout, theo theme = không', async () => {
    const { tokens } = await loadContract();
    for (const [group, names] of Object.entries(OTHER_TOKENS)) {
      for (const name of names) {
        const t = tokens.find((x) => short(x.name) === name);
        expect(t, `thiếu token ${name}`).toBeTruthy();
        expect(t!.group).toBe(group);
        expect(t!.themed, `${name} không theo theme`).toBe(false);
      }
    }
  });

  it('không có token trùng hay token ngoài danh sách', async () => {
    const { tokens } = await loadContract();
    const names = tokens.map((t) => short(t.name));
    expect(new Set(names).size).toBe(names.length);
    const expected = new Set([...COLOR_TOKENS, ...Object.values(OTHER_TOKENS).flat()]);
    expect(names.filter((n) => !expected.has(n))).toEqual([]);
  });

  it('có đủ cặp tương phản 4.5 và 3', async () => {
    const { pairs } = await loadContract();
    const find = (fg: string, bg: string) => pairs.find((p) => short(p.fg) === fg && short(p.bg) === bg);
    for (const [fg, bg] of PAIRS_4_5) expect(find(fg, bg)?.min, `${fg} / ${bg}`).toBe(4.5);
    for (const [fg, bg] of PAIRS_3) expect(find(fg, bg)?.min, `${fg} / ${bg}`).toBe(3);
  });

  it('mọi token trong cặp đều là token color của contract', async () => {
    const { tokens, pairs } = await loadContract();
    const colors = new Set(tokens.filter((t) => t.group === 'color').map((t) => short(t.name)));
    for (const p of pairs) {
      expect(colors.has(short(p.fg)), p.fg).toBe(true);
      expect(colors.has(short(p.bg)), p.bg).toBe(true);
    }
  });
});

describe('core/tokens/theme.css', () => {
  it('có --color-<tên>: var(--ds-<tên>) cho mọi token color', async () => {
    const { tokens } = await loadContract();
    const css = read('core/tokens/theme.css');
    const colors = tokens.filter((t) => t.group === 'color').map((t) => short(t.name));
    expect(colors.length).toBe(31);
    for (const name of colors) {
      expect(css, `thiếu --color-${name}`).toMatch(
        new RegExp(`--color-${name}\\s*:\\s*var\\(--ds-${name}\\)`),
      );
    }
  });

  it('khai báo @custom-variant dark và reset --color-*', () => {
    const css = read('core/tokens/theme.css');
    expect(css).toMatch(/@custom-variant\s+dark\s*\(&:where\(\.dark,\s*\.dark \*\)\)/);
    expect(css).toMatch(/--color-\*\s*:\s*initial/);
  });
});

describe('checkDs trên chính repo', () => {
  it('trả [] (core, systems, playground sạch)', async () => {
    const { checkDs } = await import('./check-ds.mjs');
    expect(checkDs(root)).toEqual([]);
  });
});
