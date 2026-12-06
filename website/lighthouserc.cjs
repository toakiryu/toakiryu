const fs = require('node:fs');
const path = require('node:path');
const { default: i18n } = require('./i18n.config.ts');
const groups = require('./performance-pages.cjs');

const dist = path.join(__dirname, 'dist');
const locales = Object.keys(i18n.locales);
const pages = [];

function findPages(directory, prefix = '') {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const relative = `${prefix}/${entry.name}`;
    if (entry.isDirectory())
      findPages(path.join(directory, entry.name), relative);
    else if (entry.isFile() && entry.name === 'index.html')
      pages.push(relative);
  }
}

for (const locale of locales) {
  const directory = path.join(dist, locale);
  if (fs.existsSync(directory)) findPages(directory, `/${locale}`);
}
if (!pages.length)
  throw new Error('No localized pages found in dist. Run the build first.');

// Select the same lexicographically first route across locales for each page type.
const routes = new Map();
for (const page of pages) {
  const locale = page.split('/')[1];
  const route = page.slice(locale.length + 1).replace(/index\.html$/, '');
  if (!routes.has(route)) routes.set(route, []);
  routes.get(route).push(page);
}
const selected = new Set();
for (const route of [...routes.keys()].toSorted()) {
  const group = groups.findIndex((pattern) => pattern.test(route));
  if (group === -1 || !selected.has(group)) {
    for (const page of routes.get(route)) selected.add(page);
    if (group !== -1) selected.add(group);
  }
}
const url = [...selected]
  .filter((item) => typeof item === 'string')
  .toSorted()
  .map((page) => `http://localhost${page}`);

module.exports = {
  ci: {
    collect: {
      staticDistDir: './dist',
      url,
      numberOfRuns: 3,
      settings: { onlyCategories: ['performance'] },
    },
    upload: {
      target: 'filesystem',
      outputDir: './.lighthouseci/reports',
    },
  },
};
