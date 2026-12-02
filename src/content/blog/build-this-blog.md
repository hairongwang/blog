---
title: 这个博客是怎么搭起来的
description: 从零到上线：Astro 内容集合、GitHub Actions 自动部署，以及给 Pages 绑定自定义域名。
pubDate: 2026-12-01
tags: ['Astro', '工程']
---

这篇算是建站笔记。目标很简单：写作时只关心 markdown，其他事情全部自动化。

## 技术选型

候选方案有三个：Jekyll、Hugo、Astro。最后选了 Astro，原因不复杂：

| 方案 | 优点 | 放弃原因 |
| --- | --- | --- |
| Jekyll | Pages 原生支持，零 CI | 本地 Ruby 环境老旧，主题生态停滞 |
| Hugo | 构建极快，单二进制 | 模板语法陡峭，改主题要学 Go template |
| Astro | 组件化、生态活跃 | 需要 CI 构建，但 Actions 足够便宜 |

Astro 最好的部分是**内容集合（Content Collections）**：用 zod 定义 frontmatter 的结构，写错字段在构建时就会报错，而不是上线后才发现页面空白。

```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});
```

新增文章就是往 `src/content/blog/` 里丢一个 `.md` 文件，没有别的步骤。

## 部署：交给 Actions

GitHub Pages 现在支持「用 Actions 构建」，不再需要把构建产物提交进仓库。工作流很短：

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: withastro/action@v3
        with:
          node-version: 22
  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/deploy-pages@v4
```

Push 到 `main` 之后，构建、上传、发布一气呵成。整个流程大约一分钟。

## 绑定自定义域名

站点的仓库产物里放一个 `CNAME` 文件，内容是域名本身：

```text
blog.hairong.wang
```

然后在域名服务商那里加一条 CNAME 记录：

- 主机记录：`blog`
- 记录类型：`CNAME`
- 记录值：`hairongwang.github.io`

最后在仓库的 **Settings → Pages** 里填上域名，等 GitHub 签发好证书，勾选 **Enforce HTTPS**。DNS 生效通常几分钟，证书可能要等十几分钟。

## 一点取舍

我没有装评论系统，也没有埋统计脚本。评论需要维护数据库和防垃圾策略，统计则容易让人把注意力从「写得好不好」转移到「有多少人看」。先写一年，再决定要不要加。

性能上，全站是纯静态 HTML，不加载任何外部字体和脚本，首屏基本就是一次请求的事。
