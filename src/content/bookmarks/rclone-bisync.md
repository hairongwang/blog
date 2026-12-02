---
title: '使用 rclone bisync 两步搭建个人云盘'
url: 'https://skywind.me/blog/archives/3671'
author: 'skywind3000'
source: 'Skywind Inside'
published: 2026-01-30
tags: ['工具', '同步']
summary: '用 rclone serve sftp 在服务器上开一个加密 SFTP 端点，再用 bisync 在客户端做双向同步，两步搭出轻量个人云盘，避开 Nextcloud 的臃肿和 Syncthing 的 P2P 依赖。'
note: 'bisync 2025 年才正式转正，作者把配置、权限、定时任务里的坑都写清楚了。'
---
