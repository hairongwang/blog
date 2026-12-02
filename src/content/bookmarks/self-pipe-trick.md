---
title: '异步事件模型的 Self-pipe trick'
url: 'https://skywind.me/blog/archives/3163'
author: 'skywind3000'
source: 'Skywind Inside'
published: 2024-11-04
tags: ['网络编程']
summary: 'select/poll 阻塞时如何被其他线程唤醒？创建一对管道或 socketpair，把读端放进事件循环，唤醒时向写端写一个字节，并配上加锁去重与复位逻辑。'
note: '跨平台的经典方案，比 Linux 专有的 eventfd 通用得多，写网络库的人建议收藏。'
---
