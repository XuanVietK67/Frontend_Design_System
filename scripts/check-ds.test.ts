import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

type Finding = {
  rule: 'DS-CORE-01' | 'DS-CORE-02' | 'DS-CORE-03' | 'DS-CORE-04';
  file: string;
  line?: number;
  message: string;
};

const scriptsDir = import.meta.dirname;
const fixture = (name: string) => path.join(scriptsDir, 'fixtures', name);
const cliPath = path.join(scriptsDir, 'check-ds.mjs');

// Import trễ: file chưa có thì từng test đỏ riêng, không cả file lỗi nạp.
async function run(name: string): Promise<Finding[]> {
  const mod = await import('./check-ds.mjs');
  return mod.checkDs(fixture(name)) as Finding[];
}

const where = (f: Finding) => `${f.file}:${f.line}`;
const byRule = (findings: Finding[], rule: Finding['rule']) => findings.filter((f) => f.rule === rule);
const ratioOf = (message: string) => {
  const m = message.match(/\d+\.\d{2}(?!\d)/);
  return m ? Number(m[0]) : Number.NaN;
};

describe('checkDs: ok', () => {
  it('không bắt các dạng hợp lệ: 0 finding', async () => {
    expect(await run('ok')).toEqual([]);
  });
});

describe('checkDs: color-literal (DS-CORE-01)', () => {
  it('bắt hex, rgb, hsl, oklch, class palette và bg-white/50 đúng file và dòng', async () => {
    const findings = await run('color-literal');
    expect(findings.every((f) => f.rule === 'DS-CORE-01')).toBe(true);
    expect(findings.map(where).sort()).toEqual(
      [
        'core/ui/card.tsx:4',
        'core/ui/card.tsx:5',
        'core/ui/card.tsx:6',
        'core/ui/card.tsx:7',
        'core/ui/card.tsx:8',
        'core/ui/card.tsx:9',
        'core/ui/card.tsx:10',
        'core/ui/extra.css:2',
        'core/ui/extra.css:5',
      ].sort(),
    );
  });

  it('file là đường dẫn tương đối với root, dùng dấu /', async () => {
    const findings = await run('color-literal');
    for (const f of findings) {
      expect(f.file.startsWith('core/')).toBe(true);
      expect(f.file).not.toContain('\\');
      expect(path.isAbsolute(f.file)).toBe(false);
    }
  });
});

describe('checkDs: arbitrary-value (DS-CORE-02)', () => {
  it('bắt p-[13px], bg-[#123456], w-[calc(100%-1rem)]; không bắt data-[state=open]:p-4', async () => {
    const findings = await run('arbitrary-value');
    expect(
      byRule(findings, 'DS-CORE-02')
        .map(where)
        .sort(),
    ).toEqual(['core/ui/box.tsx:3', 'core/ui/box.tsx:4', 'core/ui/box.tsx:5']);
  });

  it('chỉ thêm DS-CORE-01 cho hex nằm trong bg-[#123456] (dòng 4)', async () => {
    const findings = await run('arbitrary-value');
    expect(findings.filter((f) => f.rule !== 'DS-CORE-02' && f.rule !== 'DS-CORE-01')).toEqual([]);
    expect(byRule(findings, 'DS-CORE-01').every((f) => f.line === 4)).toBe(true);
  });
});

describe('checkDs: missing-token (DS-CORE-03)', () => {
  it('2 lỗi: light thiếu --ds-text, dark thiếu --ds-border-strong', async () => {
    const findings = byRule(await run('missing-token'), 'DS-CORE-03');
    expect(findings).toHaveLength(2);
    for (const f of findings) expect(f.file).toBe('systems/demo/tokens.css');

    const light = findings.find((f) => f.message.includes('--ds-text'));
    const dark = findings.find((f) => f.message.includes('--ds-border-strong'));
    expect(light?.message).toMatch(/light/);
    expect(dark?.message).toMatch(/dark/);
  });

  it('token "không" thiếu ở dark (--ds-spacing) không bị báo', async () => {
    const findings = await run('missing-token');
    expect(findings.some((f) => f.message.includes('--ds-spacing'))).toBe(false);
  });
});

describe('checkDs: low-contrast (DS-CORE-04)', () => {
  const contrast = async (system: string) =>
    byRule(await run('low-contrast'), 'DS-CORE-04').filter((f) => f.file === `systems/${system}/tokens.css`);

  it('cặp 4.5 đo ~2:1 → lỗi, message có cả hai token, light và tỉ lệ 2 chữ số', async () => {
    const findings = await contrast('text-low');
    expect(findings).toHaveLength(1);
    const [f] = findings;
    expect(f.message).toContain('--ds-text');
    expect(f.message).toContain('--ds-surface');
    expect(f.message).toMatch(/light/);
    expect(f.message).not.toMatch(/dark/);
    expect(ratioOf(f.message)).toBeCloseTo(1.98, 1);
  });

  it('cặp 3 đo ~2.5 → lỗi', async () => {
    const findings = await contrast('border-low');
    expect(findings).toHaveLength(1);
    expect(findings[0].message).toContain('--ds-border-strong');
    expect(findings[0].message).toMatch(/light/);
    expect(ratioOf(findings[0].message)).toBeCloseTo(2.43, 1);
  });

  it('cặp 3 đo ~3.2 và cặp 4.5 đo ~4.6 → không lỗi', async () => {
    expect(await contrast('pass')).toEqual([]);
  });

  it('màu trong suốt trong cặp → lỗi', async () => {
    const findings = await contrast('alpha');
    expect(findings.length).toBeGreaterThanOrEqual(1);
    expect(findings.some((f) => f.message.includes('--ds-text'))).toBe(true);
    expect(findings.every((f) => /light/.test(f.message))).toBe(true);
  });

  it('giá trị qua var(--primitive) giải đúng: chỉ cặp text lỗi với tỉ lệ ~1.98', async () => {
    const findings = await contrast('primitive');
    expect(findings).toHaveLength(1);
    expect(findings[0].message).toContain('--ds-text');
    expect(ratioOf(findings[0].message)).toBeCloseTo(1.98, 1);
  });

  it('lỗi chỉ ở dark thì message có dark, không có light', async () => {
    const findings = await contrast('dark-only');
    expect(findings).toHaveLength(1);
    expect(findings[0].message).toMatch(/dark/);
    expect(findings[0].message).not.toMatch(/light/);
    expect(ratioOf(findings[0].message)).toBeCloseTo(2.15, 1);
  });

  it('low-contrast không kéo theo lỗi DS-CORE-01..03', async () => {
    const findings = await run('low-contrast');
    expect(findings.filter((f) => f.rule !== 'DS-CORE-04')).toEqual([]);
  });
});

describe('CLI check-ds.mjs', () => {
  const cli = (name: string) =>
    spawnSync(process.execPath, [cliPath, fixture(name)], { encoding: 'utf8', cwd: scriptsDir });

  it('ok: exit 0 và in "check-ds: OK"', () => {
    const r = cli('ok');
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('check-ds: OK');
  });

  it('color-literal: exit 1, mỗi dòng "<file>:<line> <rule> <message>"', () => {
    const r = cli('color-literal');
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/core\/ui\/card\.tsx:4 DS-CORE-01 /);
    expect(r.stdout).toMatch(/core\/ui\/extra\.css:5 DS-CORE-01 /);
    expect(r.stdout).toContain('core/ui/');
    expect(r.stdout).toMatch(/:\d+/);
  });

  it('missing-token: exit 1, dòng không có line dạng "<file> <rule> <message>"', () => {
    const r = cli('missing-token');
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/systems\/demo\/tokens\.css(?::\d+)? DS-CORE-03 /);
  });
});

describe('CLI check-ds.mjs: --scan và chế độ bản cài', () => {
  const cacheBase = path.join(scriptsDir, '..', 'node_modules', '.cache', 'ds-test');
  const made: string[] = [];

  // Thư mục tạm nằm trong repo để `culori` resolve được từ bản chép của check-ds.mjs.
  function mkTmp(): string {
    fs.mkdirSync(cacheBase, { recursive: true });
    const dir = fs.mkdtempSync(path.join(cacheBase, 'cds-'));
    made.push(dir);
    return dir;
  }

  afterAll(() => {
    for (const d of made) fs.rmSync(d, { recursive: true, force: true });
  });

  const copy = (from: string, to: string) => fs.cpSync(from, to, { recursive: true });
  const run = (cwd: string, args: string[], script = cliPath) =>
    spawnSync(process.execPath, [script, ...args], { encoding: 'utf8', cwd });

  it('--scan bắt hex trong file ngoài root, đường dẫn tương đối cwd', () => {
    const tmp = mkTmp();
    copy(fixture('ok'), path.join(tmp, 'ds'));
    fs.mkdirSync(path.join(tmp, 'src'));
    fs.writeFileSync(path.join(tmp, 'src', 'App.tsx'), 'export const a = "#ff0000";\n');

    const r = run(tmp, ['ds', '--scan', 'src']);
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/src\/App\.tsx:1 DS-CORE-01 /);
  });

  it('--scan trỏ vào thư mục chứa root: không báo trùng file trong root', () => {
    const tmp = mkTmp();
    const root = path.join(tmp, 'src', 'ds');
    copy(fixture('color-literal'), root);

    const plain = run(tmp, [root]);
    const scanned = run(tmp, [root, '--scan', 'src']);
    expect(plain.status).toBe(1);
    expect(scanned.status).toBe(1);
    const count = (s: string) => s.split('\n').filter((l) => /DS-CORE-0[12] /.test(l)).length;
    expect(count(plain.stdout)).toBeGreaterThan(0);
    expect(count(scanned.stdout)).toBe(count(plain.stdout));
  });

  it('--scan lặp được và đặt trước root vẫn parse đúng', () => {
    const tmp = mkTmp();
    copy(fixture('ok'), path.join(tmp, 'ds'));
    fs.mkdirSync(path.join(tmp, 'a'));
    fs.mkdirSync(path.join(tmp, 'b'));
    fs.writeFileSync(path.join(tmp, 'a', 'x.tsx'), 'export const x = "#ff0000";\n');
    fs.writeFileSync(path.join(tmp, 'b', 'y.tsx'), 'export const y = "p-[13px]";\n');

    const r = run(tmp, ['--scan', 'a', '--scan', 'b', 'ds']);
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/a\/x\.tsx:1 DS-CORE-01 /);
    expect(r.stdout).toMatch(/b\/y\.tsx:1 DS-CORE-02 /);
  });

  // Dựng bản cài giả: <tmp>/src/design-system/{scripts,core,systems,design-system.json}.
  function mkInstalled(): { tmp: string; script: string } {
    const tmp = mkTmp();
    const ds = path.join(tmp, 'src', 'design-system');
    copy(fixture('ok'), ds);
    fs.rmSync(path.join(ds, 'playground'), { recursive: true, force: true });
    fs.mkdirSync(path.join(ds, 'scripts'), { recursive: true });
    fs.copyFileSync(cliPath, path.join(ds, 'scripts', 'check-ds.mjs'));
    fs.copyFileSync(path.join(scriptsDir, 'contract.mjs'), path.join(ds, 'scripts', 'contract.mjs'));
    fs.writeFileSync(path.join(ds, 'design-system.json'), '{ "system": "alpha" }\n');
    return { tmp, script: path.join(ds, 'scripts', 'check-ds.mjs') };
  }

  it('bản cài sạch, chạy không tham số: exit 0 và in "check-ds: OK"', () => {
    const { tmp, script } = mkInstalled();
    fs.writeFileSync(path.join(tmp, 'src', 'App.tsx'), 'export const App = () => null;\n');
    const r = run(tmp, [], script);
    expect(r.stdout).toContain('check-ds: OK');
    expect(r.status).toBe(0);
  });

  it('bản cài: bắt lỗi trong <tmp>/src/App.tsx, exit 1, đường dẫn tương đối cwd', () => {
    const { tmp, script } = mkInstalled();
    fs.writeFileSync(path.join(tmp, 'src', 'App.tsx'), 'export const c = "#ff0000";\n');
    const r = run(tmp, [], script);
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/src\/App\.tsx:1 DS-CORE-01 /);
  });

  it('bản cài: file lỗi trong src/design-system chỉ báo một lần', () => {
    const { tmp, script } = mkInstalled();
    const bad = path.join(tmp, 'src', 'design-system', 'core', 'ui', 'bad.tsx');
    fs.writeFileSync(bad, 'export const c = "#ff0000";\n');
    const r = run(tmp, [], script);
    expect(r.status).toBe(1);
    const hits = r.stdout.split('\n').filter((l) => /bad\.tsx:1 DS-CORE-01 /.test(l));
    expect(hits).toHaveLength(1);
  });
});
