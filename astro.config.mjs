import { defineConfig } from 'astro/config';

const siteUrl = new URL(process.env.QUITOVIVE_SITE_URL || 'https://vonchox.github.io/QuitoVive/');
const base = siteUrl.pathname.replace(/\/+$/, '');

export default defineConfig({
  site: siteUrl.origin,
  base: base || '/',
  trailingSlash: 'always',
  redirects: {
    '/blog/': `${base}/planes/`,
    '/blog/un-sabado-en-el-centro/': `${base}/planes/`,
    '/blog/curare-25-anos/': `${base}/planes/`,
    '/blog/escuchar-el-teatro-sucre/': `${base}/planes/`,
  },
});
