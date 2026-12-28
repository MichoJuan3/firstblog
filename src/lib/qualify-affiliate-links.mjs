import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Qualify confirmed commercial links without altering the destination, images or other attributes.
export function isAffiliateLink(href) {
  if (typeof href !== 'string') return false;
  let url;
  try { url = new URL(href); } catch { return false; }
  if (!['http:', 'https:'].includes(url.protocol)) return false;
  const host = url.hostname.toLowerCase();
  const domain = (name) => host === name || host.endsWith('.' + name);
  return ['try.printify.com', 'try.getresponsetoday.com', '1.envato.market', 'hostgator.pvxt.net', 'uplcm.com', 'amzn.to', 'click.linksynergy.com'].some(domain)
    || (domain('amazon.com') && url.searchParams.has('tag'))
    || (domain('systeme.io') && url.searchParams.has('sa'))
    || (domain('skool.com') && url.searchParams.has('ref'))
    || (domain('beacons.ai') && url.searchParams.has('c'))
    || (domain('tubemagic.com') && /(?:^#|&)aff=/.test(url.hash))
    || (domain('wise.com') && url.pathname.startsWith('/invite/'))
    || (domain('eprolo.com') && url.pathname.startsWith('/app/affiliate/'));
}

export function qualifyAffiliateHtml(html) {
  return html.replace(/<a\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi, (tag) => {
    const href = tag.match(/\s+href\s*=\s*(["'])(.*?)\1/i)?.[2]?.replaceAll('&amp;', '&');
    if (!isAffiliateLink(href)) return tag;
    const rel = /\s+rel\s*=\s*(["'])(.*?)\1/i;
    if (rel.test(tag)) return tag.replace(rel, (match, quote, value) => {
      const tokens = [...new Set([...value.split(/\s+/).filter(Boolean), 'sponsored', 'nofollow'])];
      return ' rel=' + quote + tokens.join(' ') + quote;
    });
    return tag.slice(0, -1) + ' rel="sponsored nofollow">';
  });
}

// Astro 7 uses Sätteri. Apply the same transformation to static article HTML
// in the build hook rather than switching Markdown engines or adding dependencies.
export default function qualifyAffiliateLinks() {
  return {
    name: 'techwemate-affiliate-link-qualification',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        async function walk(folder) {
          for (const entry of await readdir(folder, { withFileTypes: true })) {
            const file = join(folder, entry.name);
            if (entry.isDirectory()) await walk(file);
            else if (entry.name.endsWith('.html')) {
              const html = await readFile(file, 'utf8');
              const qualified = qualifyAffiliateHtml(html);
              if (qualified !== html) await writeFile(file, qualified, 'utf8');
            }
          }
        }
        await walk(join(fileURLToPath(dir), 'blog'));
      },
    },
  };
}
