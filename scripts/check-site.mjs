import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist', 'pages');
const textExtensions = new Set(['.html', '.css', '.js', '.json', '.xml', '.txt']);
const failures = [];

async function walk(folder) {
  const entries = await readdir(folder, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const target = path.join(folder, entry.name);
    if (entry.isDirectory()) files.push(...await walk(target));
    else files.push(target);
  }
  return files;
}

const exists = async (target) => {
  try {
    await stat(target);
    return true;
  } catch {
    return false;
  }
};

const resolveUrl = (url) => {
  const clean = url.split(/[?#]/)[0];
  return clean.endsWith('/') ? path.join(root, clean, 'index.html') : path.join(root, clean);
};

const files = await walk(root);

for (const file of files) {
  if (!textExtensions.has(path.extname(file).toLowerCase())) continue;
  const content = await readFile(file, 'utf8');
  const relative = path.relative(root, file).replaceAll('\\', '/');

  const links = [
    ...content.matchAll(/(?:href|src)="(\/[^"]*)"/g),
    ...content.matchAll(/url\('(\/[^']*)'\)/g)
  ].map((match) => match[1]);

  for (const link of new Set(links)) {
    if (link.startsWith('//')) continue;
    if (!await exists(resolveUrl(link))) failures.push(`${relative}: 缺少 ${link}`);
  }
}

const manifest = JSON.parse(await readFile(path.join(root, 'data', 'article-build-manifest.json'), 'utf8'));
const sitemap = await readFile(path.join(root, 'sitemap.xml'), 'utf8');
const feed = await readFile(path.join(root, 'feed.xml'), 'utf8');

for (const entry of manifest) {
  const articleUrl = `/${entry.replace(/index\.html$/, '')}`;
  if (!sitemap.includes(articleUrl)) failures.push(`sitemap.xml: 缺少 ${articleUrl}`);
  if (!feed.includes(articleUrl)) failures.push(`feed.xml: 缺少 ${articleUrl}`);
}

if (failures.length) {
  console.error(`站点检查未通过（${failures.length} 项）：`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`站点检查通过：${files.length} 个文件，${manifest.length} 篇文章。`);
}
