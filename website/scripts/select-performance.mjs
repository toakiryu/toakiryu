import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { constants } from 'node:fs';
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  rename,
  rm,
  copyFile,
  writeFile,
} from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { multiselect, isCancel, cancel, intro, outro } from '@clack/prompts';

import i18n from '../i18n.config.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = path.join(root, 'dist');
const reports = path.join(root, '.lighthouseci', 'reports');
const require = createRequire(import.meta.url);
const lhci = path.join(
  path.dirname(require.resolve('@lhci/cli/package.json')),
  'src/cli.js',
);

async function findRoutes() {
  const routes = new Map();
  async function walk(directory, locale, segments = []) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      if (entry.isDirectory())
        await walk(path.join(directory, entry.name), locale, [
          ...segments,
          entry.name,
        ]);
      else if (entry.isFile() && entry.name === 'index.html') {
        const route = segments.length ? `/${segments.join('/')}/` : '/';
        const pages = routes.get(route) ?? [];
        pages.push(`/${locale}${route}index.html`);
        routes.set(route, pages);
      }
    }
  }
  for (const locale of Object.keys(i18n.locales)) {
    try {
      await walk(path.join(dist, locale), locale);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  if (!routes.size)
    throw new Error('計測可能なページがありません。先にビルドしてください。');
  return routes;
}

function run(command, args, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      stdio: 'inherit',
      env: process.env,
    });
    child.once('error', reject);
    child.once('exit', (code, signal) => {
      if (code === 0) resolve();
      else reject(new Error(`コマンドが失敗しました (${signal ?? code})`));
    });
  });
}

async function readManifest(file) {
  try {
    const entries = JSON.parse(await readFile(file, 'utf8'));
    if (!Array.isArray(entries))
      throw new Error('manifest が配列ではありません');
    return entries;
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

const pathname = (entry) => {
  const route = new URL(entry.url).pathname;
  return route.endsWith('/') ? `${route}index.html` : route;
};

async function updateReports(incoming, selectedPages) {
  const manifestPath = path.join(reports, 'manifest.json');
  const old = await readManifest(manifestPath);
  const expected = new Set(selectedPages);
  for (const page of expected) {
    const entries = incoming.filter((entry) => pathname(entry) === page);
    if (
      entries.length !== 3 ||
      entries.filter((entry) => entry.isRepresentativeRun).length !== 1
    ) {
      throw new Error(
        `${page} の計測結果が不完全です。既存の集計は変更しません。`,
      );
    }
  }
  if (incoming.some((entry) => !expected.has(pathname(entry)))) {
    throw new Error('選択していないページの計測結果が含まれています。');
  }
  await mkdir(reports, { recursive: true });
  const prefix = randomUUID();
  const saved = [];
  for (const [index, entry] of incoming.entries()) {
    const report = JSON.parse(await readFile(entry.jsonPath, 'utf8'));
    const time = new Date(report.fetchTime);
    if (Number.isNaN(time.getTime()))
      throw new Error('レポートの計測時刻が無効です。');
    const route = pathname(entry)
      .replace(/\/index\.html$/, '')
      .replace(/^\/+|\/+$/g, '')
      .replace(/[^a-zA-Z0-9_-]+/g, '_');
    const timestamp = time.toISOString().replace(/[:.]/g, '-');
    const filename = `${route || 'root'}-${timestamp}-${prefix.slice(0, 8)}-${index}`;
    const htmlPath = path.join(reports, `${filename}.report.html`);
    const jsonPath = path.join(reports, `${filename}.report.json`);
    await copyFile(entry.htmlPath, htmlPath, constants.COPYFILE_EXCL);
    await copyFile(entry.jsonPath, jsonPath, constants.COPYFILE_EXCL);
    saved.push({ ...entry, htmlPath, jsonPath });
  }
  const merged = [
    ...old.filter((entry) => !expected.has(pathname(entry))),
    ...saved,
  ];
  const temporaryManifest = path.join(reports, `manifest-${prefix}.tmp`);
  await writeFile(temporaryManifest, JSON.stringify(merged, null, 2));
  await rename(temporaryManifest, manifestPath);
  return saved;
}

async function main() {
  if (!process.stdin.isTTY || !process.stdout.isTTY) {
    throw new Error(
      'ルートを選択するには対話可能なターミナルで実行してください。',
    );
  }
  const routes = await findRoutes();
  intro('Lighthouse レポートの再生成');
  const selected = await multiselect({
    message: '計測するルートを選択してください（スペースで選択、Enter で確定）',
    options: [...routes.keys()].toSorted().map((route) => ({
      value: route,
      label: route,
      hint: `${routes.get(route).length} 言語`,
    })),
    required: true,
  });
  if (isCancel(selected)) {
    cancel('キャンセルしました。');
    return;
  }
  const pages = selected.flatMap((route) => routes.get(route));
  const base = path.join(root, '.lighthouseci');
  await mkdir(base, { recursive: true });
  const temporary = await mkdtemp(path.join(base, 'select-'));
  try {
    await run(
      process.execPath,
      [
        lhci,
        'collect',
        '--no-lighthouserc',
        `--staticDistDir=${dist}`,
        ...pages.map((page) => `--url=http://localhost${page}`),
        '--numberOfRuns=3',
        '--settings.onlyCategories=performance',
      ],
      temporary,
    );
    const output = path.join(temporary, 'reports');
    await run(
      process.execPath,
      [
        lhci,
        'upload',
        '--no-lighthouserc',
        '--target=filesystem',
        `--outputDir=${output}`,
      ],
      temporary,
    );
    const saved = await updateReports(
      await readManifest(path.join(output, 'manifest.json')),
      pages,
    );
    console.log('\n代表レポート:');
    for (const entry of saved.filter((item) => item.isRepresentativeRun)) {
      console.log(`  ${pathname(entry)}: ${entry.htmlPath}`);
    }
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
  outro('選択したルートのレポートを更新しました。');
  await run(
    process.execPath,
    [path.join(root, 'scripts/summarize-performance.mjs')],
    root,
  );
}

main().catch((error) => {
  console.error(`エラー: ${error.message}`);
  process.exitCode = 1;
});
