import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';

type Conflict = { path: string; reason: 'modified' | 'untracked' };
type Result = {
  status: 'ok' | 'conflict';
  written: string[];
  removed: string[];
  conflicts: Conflict[];
  manifest: Manifest;
};
type Manifest = {
  system: string;
  version: string;
  commit: string | null;
  patterns: string[];
  locale?: string;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  files: Record<string, string>;
};

const repoRoot = path.resolve(import.meta.dirname, '..');
const cliPath = path.join(import.meta.dirname, 'install-ds.mjs');
const tmpDirs: string[] = [];

const sha = (buf: Buffer | string) => crypto.createHash('sha256').update(buf).digest('hex');
const mkTarget = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-install-'));
  tmpDirs.push(dir);
  return dir;
};
const dsDir = (target: string) => path.join(target, 'src', 'design-system');
const at = (target: string, rel: string) => path.join(dsDir(target), rel);
const readManifestFile = (target: string): Manifest =>
  JSON.parse(fs.readFileSync(at(target, 'design-system.json'), 'utf8'));
const walkFiles = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walkFiles(p) : [p];
  });
const installedFiles = (target: string) =>
  walkFiles(dsDir(target)).map((p) => path.relative(dsDir(target), p).split(path.sep).join('/'));

// Import trễ: file chưa có thì từng test đỏ riêng, không cả file lỗi nạp.
async function install(
  target: string,
  patterns: string[] | undefined,
  system = 'workspace',
  locale?: string,
): Promise<Result> {
  const mod = await import('./install-ds.mjs');
  return mod.installDs({ system, target, patterns, locale, root: repoRoot }) as Result;
}

const cli = (...args: string[]) =>
  spawnSync(process.execPath, [cliPath, ...args], { encoding: 'utf8', cwd: repoRoot });

afterAll(() => {
  for (const d of tmpDirs) fs.rmSync(d, { recursive: true, force: true });
});

describe('installDs: bố cục cài', () => {
  it('cài workspace --patterns record: có file cần, không có file demo/test/analysis/pattern khác', async () => {
    const target = mkTarget();
    const r = await install(target, ['record']);
    expect(r.status).toBe('ok');
    expect(r.conflicts).toEqual([]);

    for (const rel of [
      'design-system.json',
      'styles.css',
      'core/RULES.md',
      'core/tokens/contract.md',
      'core/tokens/theme.css',
      'core/tokens/base.css',
      'core/ui/button/button.tsx',
      'core/ui/README.md',
      'core/lib/utils.ts',
      'core/i18n/vi.ts',
      'core/i18n/en.ts',
      'core/i18n/locale.ts',
      'systems/workspace/DESIGN.md',
      'systems/workspace/tokens.css',
      'systems/workspace/fonts.ts',
      'systems/workspace/patterns/README.md',
      'systems/workspace/patterns/status.ts',
      'systems/workspace/patterns/record/record-list.tsx',
      'scripts/check-ds.mjs',
      'scripts/contract.mjs',
    ]) {
      expect(fs.existsSync(at(target, rel)), rel).toBe(true);
    }

    const files = installedFiles(target);
    for (const f of files) {
      const name = path.posix.basename(f);
      expect(/(^|[.-])demo([.-]|$)/.test(name), `file demo: ${f}`).toBe(false);
      expect(/\.test\./.test(name), `file test: ${f}`).toBe(false);
      expect(name, f).not.toBe('analysis.md');
      expect(f, f).not.toBe('core/i18n/i18n.test.ts');
      expect(f.startsWith('systems/workspace/patterns/task/'), f).toBe(false);
      expect(f.startsWith('systems/workspace/patterns/transaction/'), f).toBe(false);
      expect(f.startsWith('systems/workspace/patterns/app-shell/'), f).toBe(false);
    }
    expect(files.some((f) => f.endsWith('.demo.tsx'))).toBe(false);
  });

  it('kết quả written liệt kê đường dẫn posix tương đối với src/design-system', async () => {
    const target = mkTarget();
    const r = await install(target, ['record']);
    expect(r.written).toContain('core/ui/button/button.tsx');
    expect(r.written).toContain('design-system.json');
    for (const p of r.written) {
      expect(path.isAbsolute(p), p).toBe(false);
      expect(p, p).not.toContain('\\');
    }
  });

  it('không còn specifier @core/ @systems/; mọi import tương đối trỏ tới file đã cài', async () => {
    const target = mkTarget();
    await install(target, ['record']);
    const files = new Set(installedFiles(target));
    const spec = /(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g;
    let checked = 0;
    for (const f of files) {
      if (!/\.(ts|tsx|mjs)$/.test(f)) continue;
      const text = fs.readFileSync(at(target, f), 'utf8');
      for (const m of text.matchAll(spec)) {
        const s = m[1];
        expect(s.startsWith('@core/') || s.startsWith('@systems/'), `${f}: ${s}`).toBe(false);
        if (!s.startsWith('.')) continue;
        checked++;
        const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(f), s));
        const ok = [
          resolved,
          `${resolved}.ts`,
          `${resolved}.tsx`,
          `${resolved}.mjs`,
          `${resolved}.css`,
          `${resolved}/index.ts`,
          `${resolved}/index.tsx`,
        ].some((c) => files.has(c));
        expect(ok, `${f} import ${s} không trỏ tới file đã cài`).toBe(true);
      }
    }
    expect(checked).toBeGreaterThan(10);
  });

  it('styles.css import theme.css, base.css, tokens.css của system và có @source', async () => {
    const target = mkTarget();
    await install(target, []);
    const css = fs.readFileSync(at(target, 'styles.css'), 'utf8');
    expect(css).toContain('core/tokens/theme.css');
    expect(css).toContain('core/tokens/base.css');
    expect(css).toContain('systems/workspace/tokens.css');
    expect(css).toMatch(/@source\s+["']\.\/?["']/);
  });
});

describe('installDs: manifest', () => {
  it('system, version, commit, patterns, files = sha256 nội dung, dependencies', async () => {
    const target = mkTarget();
    const r = await install(target, ['record']);
    const m = readManifestFile(target);
    expect(m).toEqual(r.manifest);

    const pkg = JSON.parse(fs.readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
    const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: repoRoot, encoding: 'utf8' });
    expect(m.system).toBe('workspace');
    expect(m.version).toBe(pkg.version);
    expect(m.commit).toBe(head.stdout.trim());
    expect(m.patterns).toEqual(['record']);

    expect(Object.keys(m.files)).not.toContain('design-system.json');
    expect(Object.keys(m.files)).toContain('styles.css');
    for (const [rel, hash] of Object.entries(m.files)) {
      expect(sha(fs.readFileSync(at(target, rel))), rel).toBe(hash);
    }
    // mọi file cài (trừ manifest) đều có trong files
    expect(Object.keys(m.files).sort()).toEqual(
      installedFiles(target)
        .filter((f) => f !== 'design-system.json')
        .sort(),
    );

    expect(m.dependencies['radix-ui']).toBe(pkg.dependencies['radix-ui']);
    expect(m.dependencies['@fontsource-variable/inter']).toBe(pkg.dependencies['@fontsource-variable/inter']);
    expect(m.dependencies).not.toHaveProperty('recharts');
    expect(m.devDependencies.culori).toBe(pkg.dependencies.culori);
  });

  it('file manifest: key sắp xếp, JSON 2 dấu cách', async () => {
    const target = mkTarget();
    await install(target, ['record']);
    const text = fs.readFileSync(at(target, 'design-system.json'), 'utf8');
    const parsed = JSON.parse(text);
    expect(Object.keys(parsed)).toEqual([...Object.keys(parsed)].sort());
    expect(Object.keys(parsed.files)).toEqual([...Object.keys(parsed.files)].sort());
    expect(text.startsWith('{\n  "')).toBe(true);
  });

  it('--patterns transaction → có dependencies.recharts', async () => {
    const target = mkTarget();
    const r = await install(target, ['transaction']);
    expect(r.manifest.dependencies).toHaveProperty('recharts');
    expect(r.manifest.patterns).toEqual(['transaction']);
  });

  it('patterns được sắp xếp trong manifest', async () => {
    const target = mkTarget();
    const r = await install(target, ['record', 'app-shell']);
    expect(r.manifest.patterns).toEqual(['app-shell', 'record']);
  });
});

describe('installDs: chạy lại', () => {
  it('chạy lại y nguyên → ok, không xung đột, nội dung không đổi', async () => {
    const target = mkTarget();
    await install(target, ['record']);
    const before = Object.fromEntries(
      installedFiles(target).map((f) => [f, fs.readFileSync(at(target, f), 'utf8')]),
    );
    const r = await install(target, ['record']);
    expect(r.status).toBe('ok');
    expect(r.conflicts).toEqual([]);
    expect(r.removed).toEqual([]);
    const after = Object.fromEntries(
      installedFiles(target).map((f) => [f, fs.readFileSync(at(target, f), 'utf8')]),
    );
    expect(after).toEqual(before);
  });

  it('bản cũ chưa sửa (hash manifest khớp) → ghi về bản nguồn', async () => {
    const target = mkTarget();
    await install(target, ['record']);
    const x = 'core/ui/button/button.tsx';
    const source = fs.readFileSync(at(target, x), 'utf8');
    const old = `${source}\n// bản cũ\n`;
    fs.writeFileSync(at(target, x), old);
    const m = readManifestFile(target);
    m.files[x] = sha(old);
    fs.writeFileSync(at(target, 'design-system.json'), `${JSON.stringify(m, null, 2)}\n`);

    const r = await install(target, ['record']);
    expect(r.status).toBe('ok');
    expect(r.written).toContain(x);
    expect(fs.readFileSync(at(target, x), 'utf8')).toBe(source);
  });

  it('file đã sửa → xung đột modified, không ghi gì, manifest không đổi', async () => {
    const target = mkTarget();
    await install(target, ['record']);
    const y = 'core/ui/badge/badge.tsx';
    const z = 'core/ui/input/input.tsx';
    const ySource = fs.readFileSync(at(target, y), 'utf8');
    const old = `${ySource}\n// bản cũ\n`;
    fs.writeFileSync(at(target, y), old);
    const edited = `${fs.readFileSync(at(target, z), 'utf8')}\n// sửa tay\n`;
    fs.writeFileSync(at(target, z), edited);
    const m = readManifestFile(target);
    m.files[y] = sha(old);
    fs.writeFileSync(at(target, 'design-system.json'), `${JSON.stringify(m, null, 2)}\n`);
    const manifestBefore = fs.readFileSync(at(target, 'design-system.json'), 'utf8');

    const r = await install(target, ['record']);
    expect(r.status).toBe('conflict');
    expect(r.conflicts).toEqual([{ path: z, reason: 'modified' }]);
    expect(fs.readFileSync(at(target, z), 'utf8')).toBe(edited);
    expect(fs.readFileSync(at(target, y), 'utf8')).toBe(old);
    expect(fs.readFileSync(at(target, 'design-system.json'), 'utf8')).toBe(manifestBefore);
  });

  it('lần đầu cài vào thư mục có file khác nội dung → xung đột untracked', async () => {
    const target = mkTarget();
    const rel = 'core/ui/button/button.tsx';
    fs.mkdirSync(path.dirname(at(target, rel)), { recursive: true });
    fs.writeFileSync(at(target, rel), '// file của product\n');
    const r = await install(target, []);
    expect(r.status).toBe('conflict');
    expect(r.conflicts).toContainEqual({ path: rel, reason: 'untracked' });
    expect(fs.readFileSync(at(target, rel), 'utf8')).toBe('// file của product\n');
    expect(fs.existsSync(at(target, 'design-system.json'))).toBe(false);
    expect(fs.existsSync(at(target, 'core/RULES.md'))).toBe(false);
  });

  it('xóa một file đã cài → chạy lại ghi lại file đó', async () => {
    const target = mkTarget();
    await install(target, ['record']);
    const rel = 'core/ui/badge/badge.tsx';
    const source = fs.readFileSync(at(target, rel), 'utf8');
    fs.rmSync(at(target, rel));
    const r = await install(target, ['record']);
    expect(r.status).toBe('ok');
    expect(r.written).toContain(rel);
    expect(fs.readFileSync(at(target, rel), 'utf8')).toBe(source);
  });

  it('--patterns "" → xóa file record/, manifest patterns rỗng; bỏ patterns → giữ danh sách cũ', async () => {
    const target = mkTarget();
    await install(target, ['record']);
    const rel = 'systems/workspace/patterns/record/record-list.tsx';
    expect(fs.existsSync(at(target, rel))).toBe(true);

    // bỏ --patterns: giữ record
    const kept = await install(target, undefined);
    expect(kept.status).toBe('ok');
    expect(kept.manifest.patterns).toEqual(['record']);
    expect(fs.existsSync(at(target, rel))).toBe(true);

    const r = await install(target, []);
    expect(r.status).toBe('ok');
    expect(r.removed).toContain(rel);
    expect(fs.existsSync(at(target, rel))).toBe(false);
    expect(r.manifest.patterns).toEqual([]);
    expect(readManifestFile(target).patterns).toEqual([]);
    expect(readManifestFile(target).files).not.toHaveProperty(rel);
  });

  it('file sắp bị xóa mà đã sửa → xung đột modified, không xóa', async () => {
    const target = mkTarget();
    await install(target, ['record']);
    const rel = 'systems/workspace/patterns/record/record-list.tsx';
    const edited = `${fs.readFileSync(at(target, rel), 'utf8')}\n// sửa tay\n`;
    fs.writeFileSync(at(target, rel), edited);
    const r = await install(target, []);
    expect(r.status).toBe('conflict');
    expect(r.conflicts).toContainEqual({ path: rel, reason: 'modified' });
    expect(fs.readFileSync(at(target, rel), 'utf8')).toBe(edited);
  });
});

describe('installDs: locale', () => {
  const LOCALE_TS = 'core/i18n/locale.ts';
  const rewriteManifest = (target: string, m: Manifest) =>
    fs.writeFileSync(at(target, 'design-system.json'), `${JSON.stringify(m, null, 2)}\n`);

  it('mặc định → manifest.locale "vi", locale.ts giống file repo', async () => {
    const target = mkTarget();
    const r = await install(target, ['record']);
    expect(r.manifest.locale).toBe('vi');
    expect(readManifestFile(target).locale).toBe('vi');
    expect(fs.readFileSync(at(target, LOCALE_TS), 'utf8')).toBe(
      fs.readFileSync(path.join(repoRoot, LOCALE_TS), 'utf8'),
    );
  });

  it('locale en → manifest en, locale.ts trỏ en-US, cài cả vi.ts và en.ts', async () => {
    const target = mkTarget();
    const r = await install(target, ['record'], 'workspace', 'en');
    expect(r.status).toBe('ok');
    expect(r.manifest.locale).toBe('en');
    const text = fs.readFileSync(at(target, LOCALE_TS), 'utf8');
    expect(text).toContain("from './en'");
    expect(text).toContain("'en-US'");
    expect(fs.existsSync(at(target, 'core/i18n/vi.ts'))).toBe(true);
    expect(fs.existsSync(at(target, 'core/i18n/en.ts'))).toBe(true);
    expect(sha(fs.readFileSync(at(target, LOCALE_TS)))).toBe(readManifestFile(target).files[LOCALE_TS]);
  });

  it('chạy lại không có locale → giữ en', async () => {
    const target = mkTarget();
    await install(target, ['record'], 'workspace', 'en');
    const r = await install(target, undefined);
    expect(r.status).toBe('ok');
    expect(r.manifest.locale).toBe('en');
    expect(fs.readFileSync(at(target, LOCALE_TS), 'utf8')).toContain("from './en'");
  });

  it('đổi en → vi ghi lại locale.ts', async () => {
    const target = mkTarget();
    await install(target, ['record'], 'workspace', 'en');
    const r = await install(target, ['record'], 'workspace', 'vi');
    expect(r.status).toBe('ok');
    expect(r.manifest.locale).toBe('vi');
    expect(fs.readFileSync(at(target, LOCALE_TS), 'utf8')).toBe(
      fs.readFileSync(path.join(repoRoot, LOCALE_TS), 'utf8'),
    );
  });

  it('product đã cài v0.1.0 (manifest chưa có locale) → hiểu là vi, không xung đột', async () => {
    const target = mkTarget();
    await install(target, ['record']);
    const m = readManifestFile(target);
    delete m.locale;
    for (const f of Object.keys(m.files)) {
      if (f.startsWith('core/i18n/')) {
        delete m.files[f];
        fs.rmSync(at(target, f));
      }
    }
    // pagination.tsx như bản v0.1.0: nội dung khác bản nguồn, hash khớp manifest.
    const pag = 'core/ui/pagination/pagination.tsx';
    const old = `${fs.readFileSync(at(target, pag), 'utf8')}\n// v0.1.0\n`;
    fs.writeFileSync(at(target, pag), old);
    m.files[pag] = sha(old);
    rewriteManifest(target, m);

    const r = await install(target, undefined);
    expect(r.status).toBe('ok');
    expect(r.conflicts).toEqual([]);
    expect(r.manifest.locale).toBe('vi');
    expect(fs.existsSync(at(target, LOCALE_TS))).toBe(true);
    expect(fs.readFileSync(at(target, pag), 'utf8')).not.toContain('// v0.1.0');
  });

  it('locale lạ → throw, liệt kê en, vi', async () => {
    const mod = await import('./install-ds.mjs');
    const target = mkTarget();
    expect(() =>
      mod.installDs({ system: 'workspace', target, patterns: [], locale: 'fr', root: repoRoot }),
    ).toThrow(/en, vi/);
  });
});

describe('installDs: lỗi dùng', () => {
  it('system lạ, _template, pattern lạ → throw', async () => {
    const mod = await import('./install-ds.mjs');
    const target = mkTarget();
    expect(() => mod.installDs({ system: 'nope', target, patterns: [], root: repoRoot })).toThrow();
    expect(() => mod.installDs({ system: '_template', target, patterns: [], root: repoRoot })).toThrow();
    expect(() => mod.installDs({ system: 'workspace', target, patterns: ['nope'], root: repoRoot })).toThrow();
  });
});

describe('CLI install-ds.mjs', () => {
  it('system lạ → exit 2, thông báo liệt kê giá trị hợp lệ', () => {
    const r = cli('nope', mkTarget());
    expect(r.status).toBe(2);
    expect(r.stderr + r.stdout).toContain('workspace');
  });

  it('_template → exit 2', () => {
    expect(cli('_template', mkTarget()).status).toBe(2);
  });

  it('pattern lạ → exit 2, liệt kê pattern hợp lệ', () => {
    const r = cli('workspace', mkTarget(), '--patterns', 'nope');
    expect(r.status).toBe(2);
    expect(r.stderr + r.stdout).toContain('record');
  });

  it('system khác bản đã cài → exit 2', () => {
    const target = mkTarget();
    fs.mkdirSync(dsDir(target), { recursive: true });
    fs.writeFileSync(
      at(target, 'design-system.json'),
      `${JSON.stringify({ system: 'friendly', version: '0.0.1', commit: null, patterns: [], files: {} }, null, 2)}\n`,
    );
    expect(cli('workspace', target).status).toBe(2);
  });

  it('cài thành công → exit 0, in lệnh npm install và 3 dòng tích hợp', () => {
    const target = mkTarget();
    const r = cli('workspace', target, '--patterns', 'record');
    expect(r.status).toBe(0);
    expect(r.stdout).toContain('npm install');
    expect(r.stdout).toContain('npm install -D');
    expect(r.stdout).toContain('culori');
    expect(r.stdout).toContain('@import "./design-system/styles.css";');
    expect(r.stdout).toContain("import './design-system/systems/workspace/fonts';");
    expect(r.stdout).toContain('"check-ds": "node src/design-system/scripts/check-ds.mjs"');
    expect(fs.existsSync(at(target, 'design-system.json'))).toBe(true);
  });

  it('xung đột → exit 1, in đường dẫn file', () => {
    const target = mkTarget();
    expect(cli('workspace', target).status).toBe(0);
    const rel = 'core/ui/input/input.tsx';
    fs.appendFileSync(at(target, rel), '\n// sửa tay\n');
    const r = cli('workspace', target);
    expect(r.status).toBe(1);
    expect(r.stdout + r.stderr).toContain(rel);
  });

  it('--locale en và --locale=en → exit 0, manifest en', () => {
    const a = mkTarget();
    expect(cli('workspace', a, '--locale', 'en').status).toBe(0);
    expect(readManifestFile(a).locale).toBe('en');
    const b = mkTarget();
    expect(cli('workspace', b, '--locale=en').status).toBe(0);
    expect(readManifestFile(b).locale).toBe('en');
  });

  it('--locale fr → exit 2, liệt kê en, vi', () => {
    const r = cli('workspace', mkTarget(), '--locale', 'fr');
    expect(r.status).toBe(2);
    expect(r.stderr + r.stdout).toContain('en, vi');
  });

  it('--locale không có giá trị → exit 2', () => {
    expect(cli('workspace', mkTarget(), '--locale').status).toBe(2);
  });

  it('--patterns "" lần đầu và chạy lại không patterns: exit 0', () => {
    const target = mkTarget();
    expect(cli('workspace', target, '--patterns', '').status).toBe(0);
    expect(cli('workspace', target).status).toBe(0);
  });
});
