// Rehype plugin: qualify confirmed commercial destinations while retaining exact hrefs and existing rel tokens.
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

export default function qualifyAffiliateLinks() {
  return (tree) => {
    function visit(node) {
      if (node.type === 'element' && node.tagName === 'a' && isAffiliateLink(node.properties?.href)) {
        const existing = node.properties.rel;
        const rel = Array.isArray(existing) ? existing : String(existing ?? '').split(/\s+/).filter(Boolean);
        node.properties.rel = [...new Set([...rel, 'sponsored', 'nofollow'])];
      }
      for (const child of node.children ?? []) visit(child);
    }
    visit(tree);
  };
}
