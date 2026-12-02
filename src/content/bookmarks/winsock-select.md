---
title: 'WinSock 的 select 如何超过 64 个套接字限制？'
url: 'https://skywind.me/blog/archives/3112'
author: 'skywind3000'
source: 'Skywind Inside'
published: 2024-10-31
tags: ['网络编程', 'Win32']
summary: 'Windows 的 select 一次最多处理 64 个套接字。文章给出三种突破方式：重定义 FD_SETSIZE、拆分多个 select、以及其他事件机制，并解释 cygwin 如何模拟 poll。'
note: '做跨平台网络库迟早会撞上的坑，提前知道能少走很多弯路。'
---
