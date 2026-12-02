# 海荣笔记

个人博客，Astro 静态生成，部署在 GitHub Pages，绑定自定义域名 <https://blog.hairong.wang>。

## 本地开发

```bash
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # 产物在 dist/
pnpm preview    # 预览构建产物
```

## 写文章

在 `src/content/blog/` 新建 `<slug>.md`，frontmatter 结构：

```yaml
---
title: 文章标题
description: 一句话摘要，用于列表和 SEO
pubDate: 2026-12-02
updatedDate: 2026-12-02   # 可选
tags: ['工程', 'Astro']
draft: false              # true 则不构建、不显示
---
```

文件名的 slug 就是文章地址：`src/content/blog/hello-world.md` → `/blog/hello-world/`。

## 结构

```text
data/poetry-raw/    chinese-poetry 原始 JSON（MIT，未改动）
data/resources/     两个资源仓库的 README 原文（附协议）
scripts/            import-poetry.mjs / import-resources.mjs
src/
  components/     Header / Footer / ThemeToggle / PostCard
  content/blog/      markdown 文章
  content/bookmarks/ 外部文章收藏（标题 + 链接 + 摘要，不转载正文）
  data/poetry.json   归一化后的诗词数据（构建用）
  data/resources.json 解析后的资料索引
  data/trending.json 热门项目快照（构建时抓取）
  layouts/        BaseLayout（HTML 外壳、SEO、主题切换）
  lib/posts.ts    排序、日期、阅读时长、标签聚合
  pages/          首页 / 文章 / 诗词 / 资料 / 标签 / 收藏 / 关于 / 404 / rss.xml
  styles/         global.css（纸墨配色，明暗双主题）
public/poetry/poems.json  轻量索引（每日一诗 / 随机 / 标题作者）
public/poetry/texts.json  正文索引（首次搜索时按需加载）
```

## 收藏外部文章

在 `src/content/bookmarks/` 新建 `<slug>.md`：

```yaml
---
title: '文章标题'
url: 'https://原文地址'
author: '原作者'
source: '来源站点'
published: 2026-05-02
tags: ['Vim', '工具']
summary: '用自己的话写 1-2 句摘要'
note: '可选：推荐理由'
---
```

只写摘要与推荐理由，不复制原文正文，版权归原作者。

收藏页支持前端筛选，全部在浏览器里完成，不需要后端：

- **标签筛选**：出现 2 次以上的标签直接展示，长尾标签折叠在「更多」里
- **关键词搜索**：匹配标题、摘要和标签
- **深链**：`/bookmarks/#网络编程` 可分享筛选后的视图
- **无 JS 时**：筛选项自动隐藏，全部条目按年份正常展示

## 诗词库

数据来自 [chinese-poetry](https://github.com/chinese-poetry/chinese-poetry)（MIT），当前收录五个集子共 830 首：

| 集子 | 朝代 | 数量 |
| --- | --- | --- |
| 水墨唐诗 | 唐 | 176 |
| 诗经 | 先秦 | 305 |
| 楚辞 | 先秦 | 65 |
| 纳兰性德 | 清 | 258 |
| 曹操诗集 | 汉魏 | 26 |

原始 JSON 放在 `data/poetry-raw/`，归一化后生成两个文件：

```bash
pnpm poetry
```

- `src/data/poetry.json`：构建时生成 836 个静态页（首页 / 5 个合集页 / 830 首详情页）
- `public/poetry/poems.json`：浏览器端索引，支持搜索与「每日一诗」

新增集子时，把 JSON 放进 `data/poetry-raw/`，在 `scripts/import-poetry.mjs` 里加一条映射再跑 `pnpm poetry`。没有收录全唐诗与宋词全集（约 7.8 万首），是因为静态页数量和仓库体积都会失控。

## 资料索引

把两个长期维护的社区资源做成了可浏览的三层结构：总览 → 分类 → 条目。

| 来源 | 条目 | 分类 | 协议 |
| --- | --- | --- | --- |
| [free-programming-books-zh_CN](https://github.com/justjavac/free-programming-books-zh_CN) | 454 | 51 | GPL-3.0 |
| [funNLP](https://github.com/hairongwang/funNLP) | 587 | 51 | 未声明 |

```bash
pnpm resources   # data/resources/*.md -> src/data/resources.json
```

解析脚本 `scripts/import-resources.mjs` 支持两种格式：标准 markdown 列表（books）和表格 + 列表混排（NLP），会清理 emoji 短码、内联链接和 HTML 实体。

注意：两个仓库的协议不同，books 是 GPL-3.0，funNLP 未声明协议。页面只展示标题、链接与摘要，并标注来源；如需大段引用原文，请先取得原作者授权。

## 热门项目

`/trending/` 展示 GitHub 近 60 天创建、按 star 排序的项目，带中文导读。

```bash
pnpm trending   # 手动刷新（需要 GITHUB_TOKEN，否则走未认证限流）
```

- 构建前由 `prebuild` 自动执行 `scripts/fetch-trending.mjs`
- Actions 每天 01:00 UTC 定时重建，数据随部署更新
- 抓取失败时保留上一次快照，不影响构建
- 中文导读维护在 `scripts/trending-intros.json`，键为 `owner/repo`；没写导读的项目回退显示原描述
- 页面支持按语言筛选，`/trending/#Rust` 可直接分享

## 部署

推送到 `main` 即触发 `.github/workflows/deploy.yml`，构建后发布到 Pages。

首次启用：仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。

## 自定义域名

`public/CNAME` 已写好 `blog.hairong.wang`。DNS 配置：

| 类型  | 主机记录 | 记录值                    |
| ----- | -------- | ------------------------- |
| CNAME | blog     | hairongwang.github.io     |

然后在 **Settings → Pages → Custom domain** 填入域名，证书签发后勾选 **Enforce HTTPS**。
