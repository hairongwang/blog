export const SITE = {
  title: '海荣笔记',
  description: '写代码，也写思考。记录工程实践、工具与阅读，偶尔一些不成熟的判断。',
  author: 'hairongwang',
  url: 'https://blog.hairong.wang',
  github: 'https://github.com/hairongwang',
  lang: 'zh-CN',
} as const;

export const NAV = [
  { href: '/', label: '首页', key: 'home' },
  { href: '/blog/', label: '文章', key: 'blog' },
  { href: '/poetry/', label: '诗词', key: 'poetry' },
  { href: '/tags/', label: '标签', key: 'tags' },
  { href: '/bookmarks/', label: '收藏', key: 'bookmarks' },
  { href: '/about/', label: '关于', key: 'about' },
] as const;
