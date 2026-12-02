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
src/
  components/     Header / Footer / ThemeToggle / PostCard
  content/blog/   markdown 文章
  layouts/        BaseLayout（HTML 外壳、SEO、主题切换）
  lib/posts.ts    排序、日期、阅读时长、标签聚合
  pages/          首页 / 文章 / 标签 / 关于 / 404 / rss.xml
  styles/         global.css（纸墨配色，明暗双主题）
```

## 部署

推送到 `main` 即触发 `.github/workflows/deploy.yml`，构建后发布到 Pages。

首次启用：仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。

## 自定义域名

`public/CNAME` 已写好 `blog.hairong.wang`。DNS 配置：

| 类型  | 主机记录 | 记录值                    |
| ----- | -------- | ------------------------- |
| CNAME | blog     | hairongwang.github.io     |

然后在 **Settings → Pages → Custom domain** 填入域名，证书签发后勾选 **Enforce HTTPS**。
