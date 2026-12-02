export const SITE = {
  title: '海荣笔记',
  description: '写代码，也写思考。记录工程实践、工具与阅读，偶尔一些不成熟的判断。',
  author: 'hairongwang',
  url: 'https://blog.hairong.wang',
  github: 'https://github.com/hairongwang',
  lang: 'zh-CN',
} as const;

export const NAV = [
  { href: '/', label: '首页' },
  { href: '/blog/', label: '文章' },
  { href: '/tags/', label: '标签' },
  { href: '/bookmarks/', label: '收藏' },
  { href: '/about/', label: '关于' },
] as const;
