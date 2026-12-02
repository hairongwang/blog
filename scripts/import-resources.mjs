// 把两个资源仓库的 README 解析成结构化数据。
// 用法: node scripts/import-resources.mjs
// 输入: data/resources/*.md  输出: src/data/resources.json
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => readFileSync(join(root, 'data/resources', name), 'utf8');

const decodeEntities = (text) =>
  text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

const clean = (text) =>
  decodeEntities(String(text ?? ''))
    .replace(/:\w+:/g, '') // GitHub emoji 短码
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // 内联链接保留文字
    .replace(/<[^>]+>/g, '')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const slugify = (name, seen) => {
  let base = name
    .replace(/[\\/:*?"<>|#%]/g, ' ')
    .replace(/\s+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  if (!base) base = 'section';
  let slug = base;
  let n = 2;
  while (seen.has(slug)) {
    slug = `${base}-${n++}`;
  }
  seen.add(slug);
  return slug;
};

const linkPattern = /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/;

/** free-programming-books：`## 分类` + `* [书名](url) 描述` */
function parseFreeBooks(text) {
  const skip = new Set(['目录', '参与交流', '贡献指南', '致谢', 'License', '协议']);
  const categories = [];
  let current = null;

  for (const line of text.split('\n')) {
    const heading = line.match(/^##\s+(.+?)\s*$/);
    if (heading) {
      const name = clean(heading[1]).replace(/^置顶$/, '精选推荐');
      if (skip.has(name) || name.startsWith('目录')) {
        current = null;
        continue;
      }
      current = { name, items: [] };
      categories.push(current);
      continue;
    }

    if (!current) continue;

    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    if (!bullet) continue;

    const content = bullet[1];
    if (content.includes('](#') || content.startsWith('[返回目录]')) continue;

    const link = content.match(linkPattern);
    if (!link) continue;

    const title = clean(link[1]);
    const url = link[2];
    if (!title || !url) continue;

    const rest = clean(content.replace(link[0], ''));
    const desc = rest.replace(/^[-–—:：]\s*/, '').trim();
    current.items.push({ title, url, desc });
  }

  return categories.filter((category) => category.items.length);
}

/** funNLP：`# 分类` + 表格行 / 列表项 */
function parseFunNlp(text) {
  const categories = [];
  let current = null;

  const tableRow = /^\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*(.*?)\s*\|\s*$/;

  for (const raw of text.split('\n')) {
    const line = raw.trimEnd();

    const heading = line.match(/^#{1,2}\s+(.+?)\s*$/);
    if (heading) {
      const name = clean(heading[1]);
      if (!name || /NLP-Weapon|民工的乐园|Awesome|目录/.test(name)) {
        current = null;
        continue;
      }
      current = { name, items: [] };
      categories.push(current);
      continue;
    }

    if (!current) continue;

    const cells = line.match(tableRow);
    if (cells) {
      const [, nameCell, descCell, linkCell] = cells;
      if (/^:?-{2,}/.test(nameCell) || /资源名|名称/.test(nameCell)) continue;

      const link = linkCell.match(linkPattern) ?? descCell.match(linkPattern);
      if (!link || !/^https?:/.test(link[2])) continue;

      const title = clean(nameCell.replace(linkPattern, '$1')) || clean(link[1]);
      const desc = clean(descCell.replace(linkPattern, '$1'));
      current.items.push({ title, url: link[2], desc });
      continue;
    }

    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    if (!bullet) continue;

    const content = bullet[1];
    if (content.includes('](#')) continue;
    const link = content.match(linkPattern);
    if (!link) continue;

    current.items.push({
      title: clean(link[1]),
      url: link[2],
      desc: clean(content.replace(link[0], '')).replace(/^[-–—:：]\s*/, ''),
    });
  }

  return categories.filter((category) => category.items.length);
}

const build = (slug, name, repo, license, description, categories) => {
  const seen = new Set();
  let count = 0;
  const shaped = categories.map((category) => {
    count += category.items.length;
    return {
      slug: slugify(category.name, seen),
      name: category.name,
      items: category.items,
    };
  });
  return { slug, name, repo, license, description, count, categories: shaped };
};

const sources = [
  build(
    'books',
    '免费编程书籍',
    'https://github.com/justjavac/free-programming-books-zh_CN',
    'GPL-3.0',
    '中文免费的计算机编程类书籍索引，按语言与技术栈分类。',
    parseFreeBooks(read('free-books.md')),
  ),
  build(
    'nlp',
    'NLP 资源库',
    'https://github.com/hairongwang/funNLP',
    '未声明',
    '中文 NLP 资源合集：语料、词库、预训练模型、抽取与文本生成工具。',
    parseFunNlp(read('funnlp.md')),
  ),
];

writeFileSync(join(root, 'src/data/resources.json'), JSON.stringify({ sources }));

for (const source of sources) {
  console.log(`${source.name}: ${source.count} 条 / ${source.categories.length} 类`);
  const top = [...source.categories].sort((a, b) => b.items.length - a.items.length).slice(0, 3);
  console.log(`  最大分类: ${top.map((c) => `${c.name}(${c.items.length})`).join(', ')}`);
}
