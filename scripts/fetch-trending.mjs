// 构建前抓取 GitHub 热门项目，写入 src/data/trending.json。
// 用法: GITHUB_TOKEN=xxx node scripts/fetch-trending.mjs
// 失败时保留上一次的数据，不让构建中断。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outPath = join(root, 'src/data/trending.json');
const introsPath = join(root, 'scripts/trending-intros.json');

const DAYS = 60;
const LIMIT = 24;
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

const since = new Date(Date.now() - DAYS * 86400_000).toISOString().slice(0, 10);
const query = `created:>=${since} stars:>300`;
const api = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&sort=stars&order=desc&per_page=${LIMIT}`;

const loadIntros = () => {
  try {
    return JSON.parse(readFileSync(introsPath, 'utf8'));
  } catch {
    return {};
  }
};

const shape = (item, intros) => ({
  fullName: item.full_name,
  name: item.name,
  owner: item.owner?.login ?? '',
  url: item.html_url,
  description: item.description ?? '',
  intro: intros[item.full_name] ?? '',
  stars: item.stargazers_count,
  forks: item.forks_count,
  language: item.language ?? '',
  topics: (item.topics ?? []).slice(0, 4),
  createdAt: item.created_at,
  homepage: item.homepage ?? '',
});

const main = async () => {
  const intros = loadIntros();

  try {
    const res = await fetch(api, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'hairongwang-blog',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

    if (!res.ok) throw new Error(`GitHub API ${res.status}`);

    const data = await res.json();
    const repos = (data.items ?? []).map((item) => shape(item, intros));

    writeFileSync(
      outPath,
      JSON.stringify({ fetchedAt: new Date().toISOString(), query, days: DAYS, repos }),
    );
    console.log(`热门项目：抓取 ${repos.length} 个（${since} 之后创建）`);
  } catch (error) {
    console.warn(`热门项目抓取失败，沿用缓存：${error.message}`);
    if (!existsSync(outPath)) {
      writeFileSync(
        outPath,
        JSON.stringify({ fetchedAt: new Date().toISOString(), query, days: DAYS, repos: [] }),
      );
    }
  }
};

await main();
