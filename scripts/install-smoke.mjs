// Smoke: cài workspace vào Vite và Next.js App Router (fixture trong scripts/fixtures/apps),
// build, rồi chạy check-ds trong product. Cần mạng (npm install). Chạy: npm run test:install
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const scriptsDir = import.meta.dirname;
const repoRoot = path.resolve(scriptsDir, '..');
const installCli = path.join(scriptsDir, 'install-ds.mjs');
const fixturesDir = path.join(scriptsDir, 'fixtures', 'apps');

class StepError extends Error {
  constructor(step, output) {
    super(step);
    this.step = step;
    this.output = output;
  }
}

function run(step, cmd, args, cwd, { expect = 0 } = {}) {
  const r = spawnSync(cmd, args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: process.env });
  const output = `${r.stdout ?? ''}${r.stderr ?? ''}${r.error ? String(r.error) : ''}`;
  if (r.status !== expect) {
    throw new StepError(`${step} (exit ${r.status}, mong ${expect})`, output);
  }
  return output;
}

const tail = (text, n = 40) => text.trimEnd().split('\n').slice(-n).join('\n');

function installAndBuild(app, tmp) {
  fs.cpSync(path.join(fixturesDir, app), tmp, { recursive: true });
  // Mỗi app có .npmrc legacy-peer-deps=false (npm toàn cục của laptop có thể đặt true).
  fs.writeFileSync(path.join(tmp, '.npmrc'), 'legacy-peer-deps=false\n');

  // Vite: không --locale (mặc định vi). Next: --locale en.
  const localeArgs = app === 'next' ? ['--locale', 'en'] : [];
  run('install-ds', process.execPath, [installCli, 'workspace', tmp, '--patterns', 'app-shell,record', ...localeArgs], repoRoot);

  const manifestPath = path.join(tmp, 'src', 'design-system', 'design-system.json');
  if (!fs.existsSync(manifestPath)) throw new StepError('install-ds: thiếu design-system.json', '');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const wantLocale = app === 'next' ? 'en' : 'vi';
  if (manifest.locale !== wantLocale) {
    throw new StepError(`install-ds: manifest.locale là ${JSON.stringify(manifest.locale)}, mong "${wantLocale}"`, '');
  }
  const toSpecs = (deps) => Object.entries(deps ?? {}).map(([name, range]) => `${name}@${range}`);

  run('npm install (fixture)', 'npm', ['install', '--prefer-offline', '--no-audit', '--no-fund'], tmp);
  const deps = toSpecs(manifest.dependencies);
  if (deps.length) {
    run('npm install (dependencies của manifest)', 'npm', ['install', '--prefer-offline', '--no-audit', '--no-fund', ...deps], tmp);
  }
  const devDeps = toSpecs(manifest.devDependencies);
  if (devDeps.length) {
    run('npm install -D (devDependencies của manifest)', 'npm', ['install', '-D', '--prefer-offline', '--no-audit', '--no-fund', ...devDeps], tmp);
  }

  run('npm run build', 'npm', ['run', 'build'], tmp);

  if (app === 'vite') {
    const assets = path.join(tmp, 'dist', 'assets');
    const fonts = fs.existsSync(assets) ? fs.readdirSync(assets).filter((f) => f.endsWith('.woff2')) : [];
    if (fonts.length === 0) throw new StepError('vite: thiếu dist/assets/*.woff2 (font tự host)', '');
  } else {
    const html = path.join(tmp, '.next', 'server', 'app', 'index.html');
    if (!fs.existsSync(html)) throw new StepError('next: thiếu .next/server/app/index.html (trang phải được render tĩnh)', '');
    const page = fs.readFileSync(html, 'utf8');
    if (!page.includes('Lưu thay đổi')) {
      throw new StepError('next: index.html không chứa "Lưu thay đổi" (Server Component không render Button)', '');
    }
    for (const want of ['<html lang="en"', 'Previous page', 'Collapse sidebar', 'Main navigation']) {
      if (!page.includes(want)) throw new StepError(`next: index.html không chứa "${want}" (locale en)`, '');
    }
    for (const unwanted of ['Trang trước', 'Thu gọn thanh bên']) {
      if (page.includes(unwanted)) throw new StepError(`next: index.html còn "${unwanted}" (phải là locale en)`, '');
    }
    const media = path.join(tmp, '.next', 'static', 'media');
    const fonts = fs.existsSync(media) ? fs.readdirSync(media).filter((f) => f.endsWith('.woff2')) : [];
    if (fonts.length === 0) throw new StepError('next: thiếu .next/static/media/*.woff2 (font tự host)', '');
  }

  const checkDs = path.join('src', 'design-system', 'scripts', 'check-ds.mjs');
  run('check-ds (sạch)', process.execPath, [checkDs], tmp);
  const bad = path.join(tmp, 'src', 'smoke-bad.tsx');
  fs.writeFileSync(bad, 'export const bad = "#ff0000";\n');
  run('check-ds (file có #ff0000 phải exit 1)', process.execPath, [checkDs], tmp, { expect: 1 });
  fs.rmSync(bad);
}

let failed = false;
for (const app of ['vite', 'next']) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `install-smoke-${app}-`));
  try {
    installAndBuild(app, tmp);
    console.log(`install-smoke: ${app} OK`);
    fs.rmSync(tmp, { recursive: true, force: true });
  } catch (err) {
    failed = true;
    if (err instanceof StepError) {
      console.error(`install-smoke: ${app} LỖI ở bước: ${err.step}`);
      if (err.output) console.error(tail(err.output));
    } else {
      console.error(`install-smoke: ${app} LỖI: ${err instanceof Error ? err.stack : String(err)}`);
    }
    console.error(`Thư mục tạm giữ lại: ${tmp}`);
    break;
  }
}
process.exit(failed ? 1 : 0);
