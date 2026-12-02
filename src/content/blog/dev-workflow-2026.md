---
title: 2026 年，我的开发工作流
description: 从终端、编辑器到自动化脚本，记录我每天真正在用的工具，以及几条踩坑得来的原则。
pubDate: 2026-12-02
updatedDate: 2026-12-02
tags: ['工具', '方法论']
---

每年都会冒出一批新工具，但真正留在日常工作流里的往往只有少数几个。这篇记录我 2026 年的实际配置，以及背后的取舍。

## 终端

主力是 `zsh` + `starship`，没有换 fish 或 nushell，因为脚本兼容性比提示符好看更重要。

```bash
# ~/.zshrc 里最常用的几个别名
alias gs='git status -sb'
alias gd='git diff --stat'
alias ll='eza -lah --git'
alias ports='lsof -iTCP -sTCP:LISTEN -P -n'
```

`eza` 替代 `ls` 是这几年的少数「装上就回不去」的替换。`ports` 这个别名每周能省我十几分钟——排查端口占用太频繁了。

## 编辑器

VS Code 仍然是主力，但插件列表被我砍到只剩十来个：

- **语言支持**：Java、Go、Astro
- **编辑增强**：Vim 键位、Error Lens
- **协作**：GitLens（只看 blame）、Live Share（偶尔）
- **其余**：一律不装，需要时再开

原则是：**任何会持续消耗注意力而我又不每天用的插件，都删掉**。状态栏上的红点和提示音是隐形成本。

## 自动化：三件小事

不需要复杂的平台，三个脚本解决了我 80% 的重复劳动：

1. `new-post.sh`：生成带 frontmatter 的 markdown，自动填日期和文件名。
2. `backup.sh`：每周把重要目录打包到外置硬盘，用 `rsync --link-dest` 做增量。
3. `review.sh`：跑 lint、测试、类型检查，一条命令拿到全部结果。

```bash
#!/usr/bin/env bash
set -euo pipefail
pnpm lint && pnpm test -- --run && pnpm exec tsc --noEmit
```

## 几条原则

用了这么多年工具，留下来的判断标准其实很简单：

- **可替换性**：数据是纯文本，工具挂了也能迁移。
- **低维护**：不引入需要持续打理的依赖，自建服务越少越好。
- **可组合**：每个工具只做一件事，通过管道和文件组合，而不是互相绑定。

> 工具的价值不在于它有多少功能，而在于它让你少想多少事。

明年的工作流大概率会变，但这三条判断标准应该还能用。
