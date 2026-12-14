import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEMO_FILE_RE = /(^|[.-])demo([.-]|$)/;
const TEST_FILE_RE = /\.test\./;
const CODE_FILE_RE = /\.(ts|tsx|mjs)$/;
const LOCALES = { en: 'en-US', vi: 'vi-VN' };
const VALID_LOCALES = Object.keys(LOCALES).sort();

function sha256(content) {
  return crypto.createHash('sha256').update(content).digest('hex');
}

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function sortObject(obj) {
  const out = {};
  for (const key of Object.keys(obj).sort()) {
    out[key] = obj[key];
  }
  return out;
}

function isExcludedFileName(name) {
  return name === 'analysis.md' || TEST_FILE_RE.test(name) || DEMO_FILE_RE.test(name);
}

function listValidSystems(root) {
  const systemsDir = path.join(root, 'systems');
  if (!fs.existsSync(systemsDir)) return [];
  return fs
    .readdirSync(systemsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
    .filter((entry) => fs.existsSync(path.join(systemsDir, entry.name, 'tokens.css')))
    .map((entry) => entry.name)
    .sort();
}

function listValidPatterns(root, system) {
  const patternsDir = path.join(root, 'systems', system, 'patterns');
  if (!fs.existsSync(patternsDir)) return [];
  return fs
    .readdirSync(patternsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith('_'))
    .map((entry) => entry.name)
    .sort();
}

function getGitCommit(root) {
  const res = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' });
  if (res.status === 0 && res.stdout) {
    const sha = res.stdout.trim();
    if (sha) return sha;
  }
  return null;
}

function stripComments(source) {
  return source.replace(
    /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\/\/[^\n]*|\/\*[\s\S]*?\*\//g,
    (match) => {
      if (match.startsWith('//') || match.startsWith('/*')) {
        return match.replace(/[^\n]/g, ' ');
      }
      return match;
    },
  );
}

function rewriteAliases(source, relPath) {
  const fromDir = path.posix.dirname(relPath);
  return source.replace(
    /(\b(?:from|import)\s*\(?\s*)(['"])(@(?:core|systems)\/[^'"]+)\2/g,
    (_match, prefix, quote, spec) => {
      const targetRel = spec.startsWith('@core/')
        ? `core/${spec.slice('@core/'.length)}`
        : `systems/${spec.slice('@systems/'.length)}`;
      let rel = path.posix.relative(fromDir, targetRel);
      if (!rel.startsWith('.')) rel = `./${rel}`;
      return `${prefix}${quote}${rel}${quote}`;
    },
  );
}

function extractBarePackages(source) {
  const clean = stripComments(source);
  const specs = new Set();
  const patterns = [
    /\bfrom\s+['"]([^'"]+)['"]/g,
    /(?:^|[;\n])\s*import\s+['"]([^'"]+)['"]/g,
    /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  ];
  for (const re of patterns) {
    for (const m of clean.matchAll(re)) {
      specs.add(m[1]);
    }
  }
  const pkgs = new Set();
  for (const spec of specs) {
    if (!spec || spec.startsWith('.') || spec.startsWith('/') || spec.startsWith('node:')) {
      continue;
    }
    if (spec.startsWith('@')) {
      const parts = spec.split('/');
      if (parts.length >= 2) pkgs.add(`${parts[0]}/${parts[1]}`);
    } else {
      pkgs.add(spec.split('/')[0]);
    }
  }
  return pkgs;
}

function collectFilesRecursively(root, relDir, out) {
  const absDir = path.join(root, relDir);
  if (!fs.existsSync(absDir)) return;
  const entries = fs.readdirSync(absDir, { withFileTypes: true });
  for (const entry of entries) {
    const rel = toPosix(path.posix.join(relDir, entry.name));
    if (entry.isDirectory()) {
      collectFilesRecursively(root, rel, out);
    } else if (entry.isFile()) {
      if (isExcludedFileName(entry.name)) continue;
      out.push(rel);
    }
  }
}

function collectSourceFiles(root, system, selectedPatterns) {
  const files = [];
  const addIfExists = (rel) => {
    if (fs.existsSync(path.join(root, rel))) files.push(rel);
  };

  addIfExists('core/RULES.md');
  addIfExists('core/tokens/contract.md');
  addIfExists('core/tokens/theme.css');
  addIfExists('core/tokens/base.css');

  collectFilesRecursively(root, 'core/i18n', files);
  collectFilesRecursively(root, 'core/lib', files);
  collectFilesRecursively(root, 'core/ui', files);

  addIfExists(`systems/${system}/DESIGN.md`);
  addIfExists(`systems/${system}/tokens.css`);
  addIfExists(`systems/${system}/fonts.ts`);

  const patternsRootRel = `systems/${system}/patterns`;
  const patternsRootAbs = path.join(root, patternsRootRel);
  if (fs.existsSync(patternsRootAbs)) {
    for (const entry of fs.readdirSync(patternsRootAbs, { withFileTypes: true })) {
      if (entry.isFile() && !isExcludedFileName(entry.name)) {
        files.push(`${patternsRootRel}/${entry.name}`);
      }
    }
  }

  for (const pattern of selectedPatterns) {
    collectFilesRecursively(root, `${patternsRootRel}/${pattern}`, files);
  }

  addIfExists('scripts/check-ds.mjs');
  addIfExists('scripts/contract.mjs');

  return [...new Set(files)].sort();
}

function generateStylesCss(system) {
  return [
    '@import "./core/tokens/theme.css";',
    '@import "./core/tokens/base.css";',
    `@import "./systems/${system}/tokens.css";`,
    '@source "./";',
    '',
  ].join('\n');
}

function generateLocaleTs(locale) {
  const intlLocale = LOCALES[locale];
  return [
    '// Sinh bởi scripts/install-ds.mjs theo --locale. Không sửa tay (DS-CORE-06).',
    `export { ${locale}Messages as messages } from './${locale}';`,
    `export const locale = '${locale}';`,
    `export const intlLocale = '${intlLocale}';`,
    '',
  ].join('\n');
}

function pruneEmptyDirs(dir, stopAt) {
  let current = dir;
  while (current !== stopAt && current.startsWith(stopAt + path.sep)) {
    if (!fs.existsSync(current)) {
      current = path.dirname(current);
      continue;
    }
    const entries = fs.readdirSync(current);
    if (entries.length > 0) break;
    fs.rmdirSync(current);
    current = path.dirname(current);
  }
}

/**
 * Cài hoặc cập nhật một design system vào `<target>/src/design-system`.
 * @param {{ system: string; target: string; patterns?: string[]; locale?: string; root?: string }} options
 */
export function installDs({ system, target, patterns, locale, root = DEFAULT_ROOT }) {
  const absRoot = path.resolve(root);
  const validSystems = listValidSystems(absRoot);

  if (!system || system.startsWith('_') || !validSystems.includes(system)) {
    throw new Error(
      `System không hợp lệ: "${system ?? ''}". Các system hợp lệ: ${validSystems.join(', ')}`,
    );
  }

  if (!target) {
    throw new Error('Thiếu thư mục đích <thư-mục-product>.');
  }

  const dsDir = path.join(path.resolve(target), 'src', 'design-system');
  const manifestPath = path.join(dsDir, 'design-system.json');
  let prevManifest = null;
  if (fs.existsSync(manifestPath)) {
    prevManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (prevManifest.system && prevManifest.system !== system) {
      throw new Error(
        `Thư mục đích đã cài system "${prevManifest.system}", không thể cài đè bằng "${system}".`,
      );
    }
  }

  const validPatterns = listValidPatterns(absRoot, system);
  let resolvedPatterns;
  if (patterns === undefined) {
    resolvedPatterns = Array.isArray(prevManifest?.patterns) ? [...prevManifest.patterns] : [];
  } else {
    resolvedPatterns = [...patterns];
  }

  for (const p of resolvedPatterns) {
    if (!validPatterns.includes(p)) {
      throw new Error(
        `Pattern không hợp lệ cho "${system}": "${p}". Các pattern hợp lệ: ${validPatterns.join(', ')}`,
      );
    }
  }
  const selectedPatterns = [...new Set(resolvedPatterns)].sort();

  const resolvedLocale = locale === undefined ? (prevManifest?.locale ?? 'vi') : locale;
  if (!Object.hasOwn(LOCALES, resolvedLocale)) {
    throw new Error(
      `Locale không hợp lệ: "${resolvedLocale}". Các locale hợp lệ: ${VALID_LOCALES.join(', ')}`,
    );
  }

  const repoPkg = JSON.parse(fs.readFileSync(path.join(absRoot, 'package.json'), 'utf8'));
  const pkgRange = (name) => repoPkg.dependencies?.[name] ?? repoPkg.devDependencies?.[name];

  const sourceFiles = collectSourceFiles(absRoot, system, selectedPatterns);
  const desired = new Map();
  const dependencies = {};
  const devDependencies = {};

  for (const rel of sourceFiles) {
    const absSrc = path.join(absRoot, rel);
    let contentBuf;
    if (CODE_FILE_RE.test(rel)) {
      const raw = fs.readFileSync(absSrc, 'utf8');
      const rewritten = rewriteAliases(raw, rel);
      contentBuf = Buffer.from(rewritten, 'utf8');

      const pkgs = extractBarePackages(rewritten);
      const bucket = rel.startsWith('scripts/') ? devDependencies : dependencies;
      for (const pkgName of pkgs) {
        const range = pkgRange(pkgName);
        if (range) bucket[pkgName] = range;
      }
    } else {
      contentBuf = fs.readFileSync(absSrc);
    }
    desired.set(rel, contentBuf);
  }

  desired.set('core/i18n/locale.ts', Buffer.from(generateLocaleTs(resolvedLocale), 'utf8'));
  desired.set('styles.css', Buffer.from(generateStylesCss(system), 'utf8'));

  const prevFiles = prevManifest?.files ?? {};
  const conflicts = [];
  const toWrite = [];
  const toRemove = [];
  const fileHashes = {};

  const sortedDesiredKeys = [...desired.keys()].sort();
  for (const rel of sortedDesiredKeys) {
    const newBuf = desired.get(rel);
    const newHash = sha256(newBuf);
    fileHashes[rel] = newHash;

    const destPath = path.join(dsDir, rel);
    if (!fs.existsSync(destPath)) {
      toWrite.push({ rel, content: newBuf });
      continue;
    }

    const currentBuf = fs.readFileSync(destPath);
    const currentHash = sha256(currentBuf);
    const prevHash = prevFiles[rel];

    if (prevHash !== undefined) {
      if (currentHash === prevHash) {
        if (currentHash !== newHash) {
          toWrite.push({ rel, content: newBuf });
        }
      } else if (currentHash !== newHash) {
        conflicts.push({ path: rel, reason: 'modified' });
      }
    } else if (currentHash !== newHash) {
      conflicts.push({ path: rel, reason: 'untracked' });
    }
  }

  for (const rel of Object.keys(prevFiles).sort()) {
    if (desired.has(rel)) continue;
    const destPath = path.join(dsDir, rel);
    if (!fs.existsSync(destPath)) continue;
    const currentHash = sha256(fs.readFileSync(destPath));
    if (currentHash === prevFiles[rel]) {
      toRemove.push(rel);
    } else {
      conflicts.push({ path: rel, reason: 'modified' });
    }
  }

  const nextManifest = sortObject({
    commit: getGitCommit(absRoot),
    dependencies: sortObject(dependencies),
    devDependencies: sortObject(devDependencies),
    files: sortObject(fileHashes),
    locale: resolvedLocale,
    patterns: selectedPatterns,
    system,
    version: repoPkg.version ?? '0.0.0',
  });

  if (conflicts.length > 0) {
    return {
      status: 'conflict',
      written: [],
      removed: [],
      conflicts,
      manifest: prevManifest ?? nextManifest,
    };
  }

  const written = [];
  for (const item of toWrite) {
    const destPath = path.join(dsDir, item.rel);
    fs.mkdirSync(path.dirname(destPath), { recursive: true });
    fs.writeFileSync(destPath, item.content);
    written.push(item.rel);
  }

  const removed = [];
  for (const rel of toRemove) {
    const destPath = path.join(dsDir, rel);
    fs.rmSync(destPath, { force: true });
    pruneEmptyDirs(path.dirname(destPath), dsDir);
    removed.push(rel);
  }

  const manifestText = `${JSON.stringify(nextManifest, null, 2)}\n`;
  if (!fs.existsSync(manifestPath) || fs.readFileSync(manifestPath, 'utf8') !== manifestText) {
    fs.mkdirSync(dsDir, { recursive: true });
    fs.writeFileSync(manifestPath, manifestText, 'utf8');
    written.push('design-system.json');
  }

  written.sort();
  removed.sort();

  return {
    status: 'ok',
    written,
    removed,
    conflicts: [],
    manifest: nextManifest,
  };
}

function parseCliArgs(argv) {
  const positional = [];
  let patterns;
  let locale;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--patterns') {
      if (i + 1 >= argv.length) {
        throw new Error('Thiếu danh sách pattern sau --patterns');
      }
      const raw = argv[i + 1];
      patterns = raw === '' ? [] : raw.split(',').map((s) => s.trim()).filter(Boolean);
      i += 1;
    } else if (arg.startsWith('--patterns=')) {
      const raw = arg.slice('--patterns='.length);
      patterns = raw === '' ? [] : raw.split(',').map((s) => s.trim()).filter(Boolean);
    } else if (arg === '--locale') {
      if (i + 1 >= argv.length) {
        throw new Error('Thiếu giá trị locale sau --locale');
      }
      locale = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--locale=')) {
      locale = arg.slice('--locale='.length);
    } else if (arg.startsWith('-')) {
      throw new Error(`Cờ không hợp lệ: ${arg}`);
    } else {
      positional.push(arg);
    }
  }

  if (positional.length < 2) {
    throw new Error(
      'Cách dùng: node scripts/install-ds.mjs <system> <thư-mục-product> [--patterns a,b] [--locale en|vi]',
    );
  }

  return {
    system: positional[0],
    target: positional[1],
    patterns,
    locale,
  };
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  let parsed;
  try {
    parsed = parseCliArgs(process.argv.slice(2));
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(2);
  }

  let result;
  try {
    result = installDs({
      system: parsed.system,
      target: parsed.target,
      patterns: parsed.patterns,
      locale: parsed.locale,
    });
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(2);
  }

  if (result.status === 'conflict') {
    console.error('Phát hiện xung đột, không ghi hoặc xóa file nào:');
    for (const c of result.conflicts) {
      console.error(`  ${c.path} — ${c.reason}`);
    }
    console.error(
      'Cách giải quyết: hoàn tác sửa đổi, hoặc xóa file xung đột để nhận bản của design system (DS-CORE-06).',
    );
    process.exit(1);
  }

  const { manifest, written, removed } = result;
  console.log(
    `Đã cài ${manifest.system}@${manifest.version} (locale ${manifest.locale}): ghi ${written.length} file, xóa ${removed.length} file.`,
  );

  const toQuotedSpecs = (deps) =>
    Object.entries(deps).map(([name, range]) => `"${name}@${range}"`);
  const depSpecs = toQuotedSpecs(manifest.dependencies);
  if (depSpecs.length > 0) {
    console.log(`npm install ${depSpecs.join(' ')}`);
  }
  const devDepSpecs = toQuotedSpecs(manifest.devDependencies);
  if (devDepSpecs.length > 0) {
    console.log(`npm install -D ${devDepSpecs.join(' ')}`);
  }

  console.log('Tích hợp vào product:');
  console.log('  - Vite:');
  console.log(
    '    - Trong src/index.css sau @import "tailwindcss"; thêm: @import "./design-system/styles.css";',
  );
  console.log(
    `    - Trong src/main.tsx thêm: import './design-system/systems/${manifest.system}/fonts';`,
  );
  console.log('  - Next:');
  console.log(
    '    - Trong src/app/globals.css sau @import "tailwindcss"; thêm: @import "../design-system/styles.css";',
  );
  console.log(
    `    - Trong src/app/layout.tsx thêm: import '../design-system/systems/${manifest.system}/fonts';`,
  );
  console.log(
    '  - Trong package.json scripts thêm: "check-ds": "node src/design-system/scripts/check-ds.mjs"',
  );
  process.exit(0);
}
