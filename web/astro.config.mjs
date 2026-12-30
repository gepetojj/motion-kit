// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Domínio de produção; SITE_URL o substitui (ex.: um preview).
const site = process.env.SITE_URL ?? 'https://motionkit.gepetojj.com';

export default defineConfig({
  site,
  i18n: { locales: ['pt-br', 'en'], defaultLocale: 'pt-br', routing: { prefixDefaultLocale: false } },
  integrations: [sitemap({
    filter: (page) => !page.includes('/og/'),
    i18n: { defaultLocale: 'pt-br', locales: { 'pt-br': 'pt-BR', en: 'en' } },
  })],
  devToolbar: { enabled: false },
  vite: {
    plugins: [tailwindcss()],
    // os filmes vêm de ../samples, sem cópia
    server: { fs: { allow: ['..'] } },
  },
});
