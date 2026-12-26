// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import qualifyAffiliateLinks from './src/lib/qualify-affiliate-links.mjs';
import { defineConfig, fontProviders } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://techwemate.com',
  integrations: [mdx(), qualifyAffiliateLinks(), sitemap({ filter: (page) => !['/404', '/internal-cmp-check'].includes(new URL(page).pathname.replace(/\/$/, '')) })],
  // Permanent redirects are managed by Cloudflare Pages in public/_redirects.
  
  
 fonts: [
    {
      provider: fontProviders.google(),
      name: 'Inter',
      cssVariable: '--font-atkinson',
      fallbacks: ['sans-serif'],
    },
  ],
});

