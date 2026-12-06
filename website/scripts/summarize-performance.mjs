import { readFile } from 'node:fs/promises';

import i18n from '../i18n.config.ts';

const manifest = new URL(
  '../.lighthouseci/reports/manifest.json',
  import.meta.url,
);

try {
  const entries = JSON.parse(await readFile(manifest, 'utf8'));
  if (!Array.isArray(entries)) throw new Error('Invalid Lighthouse manifest');

  const representatives = entries.filter((entry) => entry.isRepresentativeRun);
  if (representatives.length === 0) {
    throw new Error('No representative Lighthouse runs found');
  }

  const locales = new Set(Object.keys(i18n.locales));
  const groups = new Map();
  for (const entry of representatives) {
    const score = entry.summary?.performance;
    if (
      typeof score !== 'number' ||
      !Number.isFinite(score) ||
      score < 0 ||
      score > 1
    ) {
      throw new Error(`Missing or invalid performance score for ${entry.url}`);
    }
    let path = new URL(entry.url).pathname.replace(/\/index\.html$/, '/');
    const segments = path.split('/');
    if (locales.has(segments[1])) {
      path = '/' + segments.slice(2).join('/');
    }
    const group = groups.get(path) ?? [];
    group.push(score * 100);
    groups.set(path, group);
  }
  const scores = [...groups].map(([path, values]) => ({
    path,
    score:
      Math.round(
        (values.reduce((sum, value) => sum + value, 0) / values.length) * 10,
      ) / 10,
  }));
  scores.sort((a, b) => a.path.localeCompare(b.path));

  const width = Math.max(...scores.map(({ path }) => path.length), 5);
  console.log('\nLighthouse performance scores (mean across locales, 0–100)');
  console.log(`| ${'route'.padEnd(width)} | performance |`);
  console.log(`| ${'-'.repeat(width)} | ----------: |`);
  for (const { path, score } of scores) {
    console.log(`| ${path.padEnd(width)} | ${String(score).padStart(11)} |`);
  }
} catch (error) {
  console.error('Could not summarize Lighthouse results:', error.message);
  process.exitCode = 1;
}
