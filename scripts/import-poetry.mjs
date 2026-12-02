// 把 chinese-poetry 的原始 JSON 归一化成站点使用的数据。
// 用法: node scripts/import-poetry.mjs
// 输入: data/poetry-raw/*.json  输出: src/data/poetry.json, public/poetry/poems.json
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const raw = (name) => JSON.parse(readFileSync(join(root, 'data/poetry-raw', name), 'utf8'));

const clean = (text) => String(text ?? '').replace(/\s+/g, ' ').trim();

const collections = [
  {
    slug: 'tang',
    name: '水墨唐诗',
    dynasty: '唐',
    description: '唐诗选本，每首附白话译注',
    poems: raw('tang.json').map((item) => ({
      title: item.title,
      author: item.author || '无名氏',
      paragraphs: item.paragraphs,
      prologue: item.prologue,
    })),
  },
  {
    slug: 'shijing',
    name: '诗经',
    dynasty: '先秦',
    description: '风、雅、颂，共三百零五篇',
    poems: raw('shijing.json').map((item) => ({
      title: item.title,
      author: '佚名',
      subtitle: [item.chapter, item.section].filter(Boolean).join('·'),
      paragraphs: item.content,
    })),
  },
  {
    slug: 'chuci',
    name: '楚辞',
    dynasty: '先秦',
    description: '屈原及后学之作，六十五篇',
    poems: raw('chuci.json').map((item) => ({
      title: item.title,
      author: item.author || '佚名',
      subtitle: item.section,
      paragraphs: item.content,
    })),
  },
  {
    slug: 'nalan',
    name: '纳兰性德',
    dynasty: '清',
    description: '饮水词人，二百五十八首',
    poems: raw('nalan.json').map((item) => ({
      title: item.title,
      author: item.author || '纳兰性德',
      paragraphs: item.para,
    })),
  },
  {
    slug: 'caocao',
    name: '曹操诗集',
    dynasty: '汉魏',
    description: '建安风骨，二十六首',
    poems: raw('caocao.json').map((item) => ({
      title: item.title,
      author: '曹操',
      paragraphs: item.paragraphs,
    })),
  },
];

const poems = [];
const manifest = [];

for (const collection of collections) {
  collection.poems.forEach((poem, index) => {
    const id = String(index + 1).padStart(3, '0');
    const paragraphs = (poem.paragraphs ?? []).map(clean).filter(Boolean);
    if (!paragraphs.length) return;

    poems.push({
      id,
      collection: collection.slug,
      title: clean(poem.title),
      author: clean(poem.author),
      dynasty: collection.dynasty,
      subtitle: poem.subtitle ? clean(poem.subtitle) : '',
      paragraphs,
      prologue: poem.prologue ? clean(poem.prologue) : '',
    });
  });

  manifest.push({
    slug: collection.slug,
    name: collection.name,
    dynasty: collection.dynasty,
    description: collection.description,
    count: collection.poems.length,
  });
}

mkdirSync(join(root, 'src/data'), { recursive: true });
mkdirSync(join(root, 'public/poetry'), { recursive: true });

writeFileSync(
  join(root, 'src/data/poetry.json'),
  JSON.stringify({ collections: manifest, poems }),
);

// 浏览器端：轻量索引（每日一诗 / 随机 / 标题作者搜索）
writeFileSync(
  join(root, 'public/poetry/poems.json'),
  JSON.stringify(
    poems.map((poem) => ({
      k: `${poem.collection}/${poem.id}`,
      c: poem.collection,
      t: poem.title,
      a: poem.author,
      d: poem.dynasty,
      s: poem.subtitle,
      y: poem.paragraphs.slice(0, 2).join('\n'),
    })),
  ),
);

// 浏览器端：正文索引（按需加载，供诗句搜索）
writeFileSync(
  join(root, 'public/poetry/texts.json'),
  JSON.stringify(
    Object.fromEntries(
      poems.map((poem) => [`${poem.collection}/${poem.id}`, poem.paragraphs.join('\n')]),
    ),
  ),
);

const total = poems.length;
console.log(`归一化完成：${manifest.length} 个集子，${total} 首`);
for (const item of manifest) {
  console.log(`  ${item.name}（${item.dynasty}）${item.count} 首`);
}
