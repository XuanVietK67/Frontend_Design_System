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
  '01', '02', '03', '04', '05', '06',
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
  const CATEGORY_TOKENS = [1, 2, 3, 4, 5, 6].flatMap((i) => [`category-${i}`, `category-${i}-surface`]);
  const SIZES = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl'];
  const OTHER_TOKENS: Record<string, string[]> = {
    type: ['font-sans', 'font-mono', ...SIZES.map((k) => `font-size-${k}`), ...SIZES.map((k) => `leading-${k}`)],
    spacing: ['spacing'],
    radius: ['sm', 'md', 'lg', 'xl'].map((k) => `radius-${k}`),
    shadow: ['sm', 'md', 'lg'].map((k) => `shadow-${k}`),
    motion: ['duration-fast', 'duration-normal', 'ease-standard'],
    density: ['control-h-sm', 'control-h-md', 'control-h-lg', 'row-h', 'control-px', 'font-size-table'],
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

  it('có 12 token --ds-category-* (6 màu + 6 nền), color, theo theme = có (lượt A)', async () => {
    const { tokens } = await loadContract();
    expect(CATEGORY_TOKENS).toHaveLength(12);
    for (const name of CATEGORY_TOKENS) {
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
    const expected = new Set([...COLOR_TOKENS, ...CATEGORY_TOKENS, ...Object.values(OTHER_TOKENS).flat()]);
    expect(names.filter((n) => !expected.has(n))).toEqual([]);
  });

  it('có đủ cặp tương phản 4.5 và 3', async () => {
    const { pairs } = await loadContract();
    const find = (fg: string, bg: string) => pairs.find((p) => short(p.fg) === fg && short(p.bg) === bg);
    for (const [fg, bg] of PAIRS_4_5) expect(find(fg, bg)?.min, `${fg} / ${bg}`).toBe(4.5);
    for (const [fg, bg] of PAIRS_3) expect(find(fg, bg)?.min, `${fg} / ${bg}`).toBe(3);
  });

  it('có cặp tương phản của token category: 3 với surface, surface-raised, category-N-surface; text 4.5 (lượt A)', async () => {
    const { pairs } = await loadContract();
    const find = (fg: string, bg: string) => pairs.find((p) => short(p.fg) === fg && short(p.bg) === bg);
    for (let i = 1; i <= 6; i++) {
      const c = `category-${i}`;
      expect(find(c, 'surface')?.min, `${c} / surface`).toBe(3);
      expect(find(c, 'surface-raised')?.min, `${c} / surface-raised`).toBe(3);
      expect(find(c, `${c}-surface`)?.min, `${c} / ${c}-surface`).toBe(3);
      expect(find('text', `${c}-surface`)?.min, `text / ${c}-surface`).toBe(4.5);
    }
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
    expect(colors.length).toBe(43);
    for (const name of colors) {
      expect(css, `thiếu --color-${name}`).toMatch(
        new RegExp(`--color-${name}\\s*:\\s*var\\(--ds-${name}\\)`),
      );
    }
  });

  it('có --spacing-control-x và --text-table trỏ tới token density', () => {
    const css = read('core/tokens/theme.css');
    expect(css).toMatch(/--spacing-control-x\s*:\s*var\(--ds-control-px\)/);
    expect(css).toMatch(/--text-table\s*:\s*var\(--ds-font-size-table\)/);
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

const DENSITY_TOKENS = [
  'control-h-sm', 'control-h-md', 'control-h-lg', 'row-h', 'control-px', 'font-size-table',
].map((n) => `--ds-${n}`);

function declarations(block: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const m of block.matchAll(/(--ds-[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}

describe('systems/workspace/tokens.css (mật độ)', () => {
  const css = () => read('systems/workspace/tokens.css');

  it('có khối [data-density="comfortable"] định nghĩa đủ 6 token density', () => {
    const m = css().match(/\[data-density="comfortable"\]\s*\{([^}]*)\}/);
    expect(m, 'thiếu khối comfortable').toBeTruthy();
    const decl = declarations(m![1]);
    for (const t of DENSITY_TOKENS) expect(decl[t], `thiếu ${t}`).toBeTruthy();
  });

  it('--ds-row-h comfortable khác :root', () => {
    const c = css();
    const rootBlock = c.match(/:root\s*\{([^}]*)\}/)![1];
    const comf = c.match(/\[data-density="comfortable"\]\s*\{([^}]*)\}/)![1];
    expect(declarations(comf)['--ds-row-h']).not.toBe(declarations(rootBlock)['--ds-row-h']);
  });
});

describe('systems/workspace/DESIGN.md', () => {
  const lines = () => read('systems/workspace/DESIGN.md').split('\n');
  const WS_LINE = /^\s*(?:[-*+]\s+|\|\s*)?(?:\*\*|`)?(DS-WS-\d{2})\b/;

  it('không quá 150 dòng', () => {
    const l = lines();
    expect(l.at(-1) === '' ? l.length - 1 : l.length).toBeLessThanOrEqual(150);
  });

  it('có DS-WS-01..21, mỗi dòng quy tắc có "Kiểm bằng:", không trùng mã (lượt B)', () => {
    const ruleLines = lines().filter((l) => WS_LINE.test(l));
    const codes = ruleLines.map((l) => l.match(WS_LINE)![1]);
    for (let i = 1; i <= 21; i++) {
      const code = `DS-WS-${String(i).padStart(2, '0')}`;
      expect(codes, `thiếu ${code}`).toContain(code);
    }
    expect(new Set(codes).size).toBe(codes.length);
    for (const line of ruleLines) expect(line, line).toMatch(/Kiểm bằng:/);
  });

  it('câu dẫn nói đúng số quy tắc riêng (21) (lượt B)', () => {
    expect(read('systems/workspace/DESIGN.md')).toMatch(/Bổ sung 21 quy tắc/);
  });

  it('DS-WS-11 nêu inbox, calendar, approval và giữ record, task, transaction (lượt B)', () => {
    const line = lines().find((l) => /DS-WS-11\b/.test(l)) ?? '';
    for (const name of ['record', 'task', 'transaction', 'inbox', 'calendar', 'approval']) {
      expect(line, name).toContain(`\`${name}\``);
    }
  });

  it('DS-WS-18..21 giữ nội dung chính (lượt B)', () => {
    const line = (code: string) => lines().find((l) => new RegExp(`${code}\\b`).test(l)) ?? '';
    expect(line('DS-WS-18')).toContain('Ghi chú nội bộ');
    expect(line('DS-WS-18')).toContain('status-warning-surface');
    expect(line('DS-WS-19')).toContain('aria-keyshortcuts');
    expect(line('DS-WS-19')).toContain('?');
    expect(line('DS-WS-20')).toContain('--ds-category-1..6');
    expect(line('DS-WS-20')).toContain('Tabs');
    expect(line('DS-WS-21')).toContain('Đạt');
    expect(line('DS-WS-21')).toContain('Không đạt');
    expect(line('DS-WS-21')).toContain('lý do');
  });

  it('bảng "## Pattern đi kèm" có 7 dòng, mỗi pattern một dòng (lượt B)', () => {
    const l = lines();
    const start = l.findIndex((x) => x.trim() === '## Pattern đi kèm');
    expect(start, 'thiếu mục ## Pattern đi kèm').toBeGreaterThanOrEqual(0);
    const rest = l.slice(start + 1);
    const end = rest.findIndex((x) => /^## /.test(x));
    const rows = (end < 0 ? rest : rest.slice(0, end)).filter(
      (x) => x.trim().startsWith('|') && !/^\|[\s:|-]+\|?$/.test(x.trim()),
    );
    // dòng đầu là tiêu đề cột
    const body = rows.slice(1);
    expect(body).toHaveLength(7);
    for (const name of PATTERNS) {
      expect(body.filter((r) => r.includes(`\`${name}\``)), name).toHaveLength(1);
    }
  });

  it('có các heading bắt buộc', () => {
    const text = read('systems/workspace/DESIGN.md');
    for (const h of [
      '## Khi nào dùng',
      '## Khi không dùng',
      '## Quy tắc riêng (DS-WS)',
      '## Anti-pattern',
      '## Cài đặt',
    ]) {
      expect(text, h).toContain(h);
    }
  });
});

describe('catalog.md', () => {
  it('có dòng system workspace', () => {
    expect(read('catalog.md')).toMatch(/^\|\s*`?workspace`?\s*\|/m);
  });

  it('dòng workspace ghi "Có component core và 7 pattern" (lượt B)', () => {
    const row = read('catalog.md')
      .split('\n')
      .find((x) => /^\|\s*`?workspace`?\s*\|/.test(x))!;
    expect(row).toContain('Có component core và 7 pattern');
  });

  const lineCount = (text: string) => {
    const rows = text.split('\n');
    return rows.at(-1) === '' ? rows.length - 1 : rows.length;
  };
  const tableAfter = (text: string, heading: RegExp) => {
    const l = text.split('\n');
    const start = l.findIndex((x) => heading.test(x));
    expect(start, `thiếu mục ${heading}`).toBeGreaterThanOrEqual(0);
    const rest = l.slice(start + 1);
    const end = rest.findIndex((x) => /^#{1,6}\s/.test(x));
    return (end < 0 ? rest : rest.slice(0, end)).filter((x) => x.trim().startsWith('|'));
  };

  it('không quá 80 dòng', () => {
    expect(lineCount(read('catalog.md'))).toBeLessThanOrEqual(80);
  });

  it('có đủ 3 câu hỏi chọn đúng chữ', () => {
    const text = read('catalog.md');
    expect(text).toContain('Người dùng là khách hàng cuối hay người vận hành?');
    expect(text).toContain('Product có ảnh / illustration riêng không?');
    expect(text).toContain('Đơn vị làm việc chính là gì?');
  });

  it('bảng system có header Hợp với, Không dùng khi, Mật độ, Cần asset', () => {
    const header = read('catalog.md')
      .split('\n')
      .find((x) => x.trim().startsWith('|') && x.includes('Hợp với'))!;
    expect(header, 'thiếu header bảng system').toBeTruthy();
    for (const col of ['Mã', 'Hợp với', 'Không dùng khi', 'Mật độ', 'Cần asset']) {
      expect(header, col).toContain(col);
    }
  });

  it('bảng "Pattern dùng kèm": cột Đơn vị làm việc, cột System, 7 mã pattern của workspace (lượt B)', () => {
    const rows = tableAfter(read('catalog.md'), /^#{1,6}\s+Pattern dùng kèm/);
    expect(rows[0]).toMatch(/^\|\s*Đơn vị làm việc\b/);
    expect(rows[0]).toContain('System');
    for (const name of PATTERNS) {
      expect(rows.some((r) => r.includes(name) && r.includes('workspace')), name).toBe(true);
    }
  });

  it('nhắc install-ds và docs/agent-guide.md', () => {
    const text = read('catalog.md');
    expect(text).toContain('install-ds');
    expect(text).toContain('docs/agent-guide.md');
  });
});

describe('core/RULES.md: DS-CORE-06', () => {
  it('có quy tắc DS-CORE-06 về src/design-system và install-ds', () => {
    const line = read('core/RULES.md')
      .split('\n')
      .find((l) => /DS-CORE-06\b/.test(l))!;
    expect(line, 'thiếu DS-CORE-06').toBeTruthy();
    expect(line).toContain('src/design-system/');
    expect(line).toContain('install-ds');
  });
});

describe('docs/agent-guide.md', () => {
  const HEADINGS = [
    '## Plan',
    '## Set up',
    '## Tests',
    '## Implement',
    '## Review',
    '## Cập nhật design system',
    '## Đồng bộ artifact',
    '## Đề xuất sửa CLAUDE.md của đội',
  ];

  it('không quá 160 dòng, đủ 8 heading', () => {
    const rows = read('docs/agent-guide.md').split('\n');
    expect(rows.at(-1) === '' ? rows.length - 1 : rows.length).toBeLessThanOrEqual(160);
    for (const h of HEADINGS) expect(rows, h).toContain(h);
  });

  it('nhắc install-ds.mjs và check-ds.mjs', () => {
    const text = read('docs/agent-guide.md');
    expect(text).toContain('install-ds.mjs');
    expect(text).toContain('check-ds.mjs');
  });
});

describe('CHANGELOG.md và version', () => {
  it('package.json version là semver, CHANGELOG có "## [<version>]"', () => {
    const pkg = JSON.parse(read('package.json')) as { version?: string };
    expect(pkg.version, 'thiếu version').toMatch(/^\d+\.\d+\.\d+$/);
    expect(read('CHANGELOG.md')).toContain(`## [${pkg.version}]`);
  });
});

describe('locale en (#13)', () => {
  const ruleLine = (code: string) =>
    read('core/RULES.md')
      .split('\n')
      .find((l) => new RegExp(`${code}\\b`).test(l)) ?? '';

  it('catalog.md, docs/agent-guide.md, README.md nhắc --locale', () => {
    for (const f of ['catalog.md', 'docs/agent-guide.md', 'README.md']) {
      expect(read(f), f).toContain('--locale');
    }
  });

  it('catalog.md: product có nội dung tiếng Anh chọn --locale en', () => {
    expect(read('catalog.md')).toMatch(/tiếng Anh[^\n]*--locale en|--locale en[^\n]*tiếng Anh/);
  });

  it('RULES: DS-CORE-51 nhắc locale, DS-CORE-53 nhắc en-US', () => {
    expect(ruleLine('DS-CORE-51')).toContain('locale');
    expect(ruleLine('DS-CORE-53')).toContain('en-US');
  });

  it('CHANGELOG có "## [0.2.0]"', () => {
    expect(read('CHANGELOG.md')).toContain('## [0.2.0]');
  });
});

describe('package.json: test:install', () => {
  it('có script test:install chạy install-smoke.mjs', () => {
    const pkg = JSON.parse(read('package.json')) as { scripts: Record<string, string> };
    expect(pkg.scripts['test:install']).toBe('node scripts/install-smoke.mjs');
  });
});

describe('import giữa file demo và file thường', () => {
  const DEMO = /(^|[.-])demo([.-]|$)/;
  const IMPORT = /(?:from\s+|import\s*\(\s*|import\s+)['"](\.[^'"]*)['"]/g;

  function walk(dir: string): string[] {
    return fs.readdirSync(path.join(root, dir), { withFileTypes: true }).flatMap((e) => {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) return walk(rel);
      return /\.tsx?$/.test(e.name) ? [rel] : [];
    });
  }

  const files = () => [
    ...walk('core/ui'),
    ...walk('core/lib'),
    ...walk('systems/workspace/patterns'),
  ];
  const importsOf = (f: string) =>
    [...read(f).matchAll(IMPORT)].map((m) => path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1])));
  const isDemoPath = (p: string) => p.split('/').some((seg) => DEMO.test(seg.replace(/\.(tsx?)$/, '')));

  it('file không-demo không import file demo', () => {
    const offenders: string[] = [];
    for (const f of files()) {
      if (isDemoPath(path.posix.basename(f)) || /\.test\./.test(f)) continue;
      for (const target of importsOf(f)) {
        if (isDemoPath(path.posix.basename(target))) offenders.push(`${f} → ${target}`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it('file không-demo không import thư mục pattern khác', () => {
    const base = 'systems/workspace/patterns';
    const offenders: string[] = [];
    for (const f of walk(base)) {
      if (isDemoPath(path.posix.basename(f)) || /\.test\./.test(f)) continue;
      const own = f.slice(base.length + 1).split('/');
      const ownDir = own.length > 1 ? own[0] : null;
      for (const target of importsOf(f)) {
        if (!target.startsWith(`${base}/`)) continue;
        const parts = target.slice(base.length + 1).split('/');
        if (parts.length > 1 && parts[0] !== ownDir) offenders.push(`${f} → ${target}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});

const PATTERNS = ['app-shell', 'record', 'task', 'transaction', 'inbox', 'calendar', 'approval'];
const DEMO_FILES_A = [
  'app-shell/app-shell.demo.tsx',
  'record/record-list.demo.tsx',
  'record/record-detail.demo.tsx',
  'task/task-list.demo.tsx',
  'task/task-detail.demo.tsx',
  'transaction/transaction-overview.demo.tsx',
  'transaction/transaction-detail.demo.tsx',
  'calendar/calendar.demo.tsx',
  'approval/approval-queue.demo.tsx',
  'approval/approval-detail.demo.tsx',
];
const DEMO_FILES_B = ['inbox/inbox.demo.tsx'];
const README_HEADINGS = [
  '## Khi nào dùng',
  '## Cấu thành',
  '## Hành vi',
  '## Responsive',
  '## Trạng thái',
  '## A11y',
  '## Không nên',
  '## Quy tắc liên quan',
];

describe('systems/workspace/patterns', () => {
  const base = 'systems/workspace/patterns';

  for (const name of PATTERNS) {
    it(`${name}: README ≤ 80 dòng, đủ 8 heading, có ≥ 1 *.demo.tsx`, () => {
      const dir = path.join(root, base, name);
      expect(fs.existsSync(dir), `thiếu thư mục ${base}/${name}`).toBe(true);
      const readme = fs.readFileSync(path.join(dir, 'README.md'), 'utf8');
      const rows = readme.split('\n');
      expect(rows.at(-1) === '' ? rows.length - 1 : rows.length).toBeLessThanOrEqual(80);
      for (const h of README_HEADINGS) expect(rows, `${name}: thiếu ${h}`).toContain(h);
      expect(fs.readdirSync(dir).some((f) => f.endsWith('.demo.tsx')), `${name}: thiếu demo`).toBe(true);
    });
  }

  it('đủ file demo theo tên: 7 cũ + calendar, approval-queue, approval-detail (lượt A)', () => {
    for (const f of DEMO_FILES_A) expect(fs.existsSync(path.join(root, base, f)), `thiếu ${f}`).toBe(true);
  });

  it('đủ 11 file demo theo tên, gồm inbox (lượt B)', () => {
    for (const f of [...DEMO_FILES_A, ...DEMO_FILES_B]) {
      expect(fs.existsSync(path.join(root, base, f)), `thiếu ${f}`).toBe(true);
    }
    expect(DEMO_FILES_A.length + DEMO_FILES_B.length).toBe(11);
  });

  it('patterns/README.md có bảng 7 pattern, nhắc demo.ts và Recharts (lượt B)', () => {
    const text = read(`${base}/README.md`);
    for (const name of PATTERNS) expect(text, name).toContain(`\`${name}\``);
    expect(text).toMatch(/Recharts/);
    expect(text).toMatch(/demo\.ts/);
  });

  it('chỉ transaction/ được import recharts', async () => {
    const { execFileSync } = await import('node:child_process');
    const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
      cwd: root,
      encoding: 'utf8',
    })
      .split('\0')
      .filter((f) => /\.(tsx?|mjs|cjs|js|jsx)$/.test(f))
      .filter((f) => f !== 'scripts/docs.test.ts' && fs.existsSync(path.join(root, f)));
    const importRe = /(?:from\s+|import\s*\(\s*|require\s*\(\s*|import\s+)['"]recharts(?:\/[^'"]*)?['"]/;
    const importers = files.filter((f) => importRe.test(fs.readFileSync(path.join(root, f), 'utf8')));
    expect(importers.length, 'revenue-chart.tsx phải import recharts').toBeGreaterThan(0);
    for (const f of importers) {
      expect(f.startsWith(`${base}/transaction/`), `${f} import recharts ngoài transaction/`).toBe(true);
    }
  });
});

const UI_DIRS = [
  'button', 'icon-button', 'input', 'textarea', 'field', 'checkbox', 'radio', 'switch', 'badge',
  'avatar', 'skeleton', 'empty-state', 'table', 'pagination', 'select', 'combobox', 'tabs',
  'tooltip', 'dropdown-menu', 'dialog', 'sheet', 'toast', 'command',
  'image-card', 'carousel', 'date-picker', 'quantity-picker', 'rating', 'chip', 'steps', 'progress',
];

describe('core/ui', () => {
  it('có 31 thư mục component (23 + 8 cho người dùng cuối)', () => {
    expect(UI_DIRS).toHaveLength(31);
    const actual = fs
      .readdirSync(path.join(root, 'core/ui'), { withFileTypes: true })
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort();
    expect(actual).toEqual([...UI_DIRS].sort());
  });

  it('có core/ui/sheet/bottom-sheet.demo.tsx', () => {
    expect(fs.existsSync(path.join(root, 'core/ui/sheet/bottom-sheet.demo.tsx'))).toBe(true);
  });

  it('file không-demo, không-test trong core/ui không chứa "workspace" hay "friendly"', () => {
    const files = fs
      .globSync('core/ui/**/*.{ts,tsx}', { cwd: root })
      .filter((f) => !/(^|[./-])demo([.-]|$)/.test(f) && !/\.test\./.test(f));
    expect(files.length).toBeGreaterThan(30);
    const hits = files.filter((f) => /workspace|friendly/i.test(read(f)));
    expect(hits).toEqual([]);
  });

  for (const name of UI_DIRS) {
    it(`${name}: README đủ 4 heading và có *.demo.tsx`, () => {
      const dir = path.join(root, 'core/ui', name);
      expect(fs.existsSync(dir), `thiếu thư mục core/ui/${name}`).toBe(true);
      const readme = fs.readFileSync(path.join(dir, 'README.md'), 'utf8');
      for (const h of ['## Khi nào dùng', '## Props', '## A11y', '## Không nên']) {
        expect(readme, `${name}: thiếu ${h}`).toContain(h);
      }
      expect(readme.split('\n').length).toBeLessThanOrEqual(61);
      expect(fs.readdirSync(dir).some((f) => f.endsWith('.demo.tsx')), `${name}: thiếu demo`).toBe(true);
    });
  }
});

describe('phiên bản 0.5.0 (#5)', () => {
  it('package.json version 0.5.0 và CHANGELOG có "## [0.5.0]"', () => {
    const pkg = JSON.parse(read('package.json')) as { version?: string };
    expect(pkg.version).toBe('0.5.0');
    expect(read('CHANGELOG.md')).toContain('## [0.5.0]');
  });

  it('package-lock.json: hai trường version của gói gốc là 0.5.0', () => {
    const lock = JSON.parse(read('package-lock.json')) as { version?: string; packages?: Record<string, { version?: string }> };
    expect(lock.version).toBe('0.5.0');
    expect(lock.packages?.['']?.version).toBe('0.5.0');
  });
});

describe('tên sản phẩm tham chiếu của #4', () => {
  const REF = ['Intercom', 'Superhuman', 'Notion', 'Ramp'];

  it('danh sách tham khảo có Intercom, Superhuman, Notion, Ramp (test tên bắt đúng từ danh sách này)', () => {
    const ref = fs.readdirSync(path.join(root, 'docs/references')).find((f) => f.startsWith('danh-sách-25'))!;
    const text = read(`docs/references/${ref}`);
    for (const name of REF) expect(text, name).toMatch(new RegExp(`\\*\\*\\d+\\.\\s+${name}\\b[^*]*\\*\\*`));
  });

  it('Intercom, Superhuman, Notion, Ramp chỉ xuất hiện trong systems/*/analysis.md và docs/references (khớp nguyên từ, phân biệt hoa thường)', async () => {
    const { execFileSync } = await import('node:child_process');
    const re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${REF.join('|')})(?![\\p{L}\\p{N}])`, 'u');
    const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
      cwd: root,
      encoding: 'utf8',
    })
      .split('\0')
      .filter(Boolean)
      .filter((f) => !/^systems\/[^/]+\/analysis\.md$/.test(f))
      .filter((f) => !f.startsWith('docs/references/'))
      .filter((f) => f !== 'package-lock.json' && f !== 'scripts/docs.test.ts')
      .filter((f) => fs.existsSync(path.join(root, f)) && !/\.(png|jpe?g|woff2?|ico)$/.test(f));
    const hits = files.filter((f) => re.test(fs.readFileSync(path.join(root, f), 'utf8')));
    expect(hits).toEqual([]);
  });
});

const toRem = (css: string, name: string): number => {
  const m = css.match(new RegExp(`${name}:\\s*([0-9.]+)rem`));
  expect(m, `thiếu ${name} (đơn vị rem)`).toBeTruthy();
  return parseFloat(m![1]);
};

describe('systems/friendly (#5)', () => {
  const css = () => read('systems/friendly/tokens.css');

  it('tokens.css: một mật độ, không có khối comfortable', () => {
    expect(css()).not.toMatch(/\[data-density="comfortable"\]/);
  });

  it('tokens.css: chữ cơ sở 1rem, sm ≥ 1rem, control-h-sm ≥ 2.75rem (chạm 44px)', () => {
    expect(toRem(css(), '--ds-font-size-base')).toBe(1);
    expect(toRem(css(), '--ds-font-size-sm')).toBeGreaterThanOrEqual(1);
    expect(toRem(css(), '--ds-control-h-sm')).toBeGreaterThanOrEqual(2.75);
  });

  it('tokens.css có :root và .dark', () => {
    expect(css()).toMatch(/:root\s*\{/);
    expect(css()).toMatch(/\.dark\s*\{/);
  });

  it('fonts.ts import gói Plus Jakarta Sans', () => {
    expect(read('systems/friendly/fonts.ts')).toContain('@fontsource-variable/plus-jakarta-sans');
  });

  it('có patterns/README.md', () => {
    expect(fs.existsSync(path.join(root, 'systems/friendly/patterns/README.md'))).toBe(true);
  });

  it('analysis.md có "## Art direction"', () => {
    expect(read('systems/friendly/analysis.md')).toContain('## Art direction');
  });
});

describe('systems/friendly/DESIGN.md (#5)', () => {
  const text = () => read('systems/friendly/DESIGN.md');

  it('không quá 150 dòng', () => {
    expect(text().split('\n').length).toBeLessThanOrEqual(150);
  });

  it('có đủ heading bắt buộc', () => {
    for (const h of [
      '## Khi nào dùng',
      '## Khi không dùng',
      '## Nguyên tắc thị giác',
      '## Art direction',
      '## Quy tắc riêng (DS-FR)',
      '## Anti-pattern',
      '## Cài đặt',
      '## Pattern đi kèm',
    ]) {
      expect(text(), h).toContain(h);
    }
  });

  it('có DS-FR-01..12, mỗi mã đúng một dòng định nghĩa và dòng đó có "Kiểm bằng:"', () => {
    const lines = text().split('\n');
    for (let n = 1; n <= 12; n++) {
      const code = `DS-FR-${String(n).padStart(2, '0')}`;
      const re = new RegExp(`^\\s*(?:[-*+]\\s+|\\|\\s*)?(?:\\*\\*|\`)?${code}\\b`);
      const defs = lines.filter((l) => re.test(l));
      expect(defs, code).toHaveLength(1);
      expect(defs[0], code).toContain('Kiểm bằng:');
    }
  });
});

describe('catalog.md: friendly (#5)', () => {
  it('có dòng system friendly trong bảng, ≤ 80 dòng', () => {
    const text = read('catalog.md');
    expect(text).toMatch(/^\|\s*`?friendly`?\s*\|/m);
    expect(text.split('\n').length).toBeLessThanOrEqual(80);
  });

  it('không còn câu "friendly sẽ thêm" trong *.md (ngoài docs/references)', async () => {
    const { execFileSync } = await import('node:child_process');
    const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
      cwd: root,
      encoding: 'utf8',
    })
      .split('\0')
      .filter((f) => f.endsWith('.md') && !f.startsWith('docs/references/') && fs.existsSync(path.join(root, f)));
    const hits = files.filter((f) => /friendly sẽ thêm/i.test(read(f)));
    expect(hits).toEqual([]);
  });
});

describe('tên sản phẩm tham chiếu', () => {
  it('không xuất hiện ngoài systems/*/analysis.md, docs/references, package-lock.json', async () => {
    const { execFileSync } = await import('node:child_process');
    const ref = fs
      .readdirSync(path.join(root, 'docs/references'))
      .find((f) => f.startsWith('danh-sách-25'))!;
    const names = new Set<string>(['Geist', 'Supabase']);
    for (const line of read(`docs/references/${ref}`).split('\n')) {
      if (!line.includes('$\\rightarrow$')) continue;
      for (const m of line.matchAll(/\*\*\d+\.\s+([^*]+?)\*\*/g)) names.add(m[1].trim());
    }
    expect(names.size).toBeGreaterThanOrEqual(25);
    const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(?<![\\p{L}\\p{N}])(?:${[...names].map(escape).join('|')})(?![\\p{L}\\p{N}])`, 'u');

    const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
      cwd: root,
      encoding: 'utf8',
    })
      .split('\0')
      .filter(Boolean)
      .filter((f) => !/^systems\/[^/]+\/analysis\.md$/.test(f))
      .filter((f) => !f.startsWith('docs/references/'))
      .filter((f) => f !== 'package-lock.json' && f !== 'scripts/docs.test.ts')
      .filter((f) => fs.existsSync(path.join(root, f)) && !/\.(png|jpe?g|woff2?|ico)$/.test(f));

    const hits: string[] = [];
    for (const f of files) {
      const m = fs.readFileSync(path.join(root, f), 'utf8').match(re);
      if (m) hits.push(`${f}: ${m[0]}`);
    }
    expect(hits).toEqual([]);
  });
});
