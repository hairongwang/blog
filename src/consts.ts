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
  { href: '/trending/', label: '热门', key: 'trending' },
  { href: '/resources/', label: '资料', key: 'resources' },
  { href: '/bookmarks/', label: '收藏', key: 'bookmarks' },
  { href: '/about/', label: '关于', key: 'about' },
] as const;
