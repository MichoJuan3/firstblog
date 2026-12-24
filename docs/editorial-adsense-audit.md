# Phase 4 — Editorial and AdSense readiness audit

Baseline: main at 44476a3. This is an inventory and risk triage, not a Google approval or a factual verification of every article. No external affiliate URLs, tracking IDs, worker endpoints or ad rotation code are intentionally changed. No articles are deleted or unpublished.

## Inventory

- 48 Markdown article files, all marked non-draft (English-language titles and content, no FR article collection found). Two dedicated finance landing pages in EN/FR already have reciprocal hreflang. Both now include the same practical transfer comparison, official Wise references and prominent referral disclosure; existing Wise and TikTok destinations are unchanged.
- Approximate article body word counts: 733–3060. Word count alone does not measure value.
- 31 articles contain no literal external HTTP URL in the body; external links in the others often point to offers, not independent evidence. This is a sourcing review queue, not a requirement that every article has external links.
- 27 articles have no explicit Markdown /blog/ links (some have generated related articles or another link format). One article uses default author metadata; two are credited to TechWeMate and should not be displayed as personally authored by Jean Paul Michel.
- Pairwise unique five-word shingle overlap across all article bodies: highest 4.39% (HR software / business wireless). No near-identical pair identified by this heuristic; topic overlap and external originality still require human review.

## Priority findings

- P0: check actual Google AdSense account approval/policy center and establish a Google-certified CMP for applicable traffic before serving personalized ads in EEA/UK/Switzerland. Existing custom consent dialog is not proof of certification. The account setup, GTM container and consent implementation are not altered here.
- P0: inspect live rotating creatives, especially any restricted product categories or unclear destination, and confirm advertising/promotional material never outweighs publisher content. No click tests; worker and all integrations remain intact. Trust pages should be ad-free (dynamic/Google ad placements excluded on About, Contact, Editorial Policy and 404; Payhip footer and existing commercial links retained).
- P1: prioritize absolute income/financial freedom claims, profit calculations, product-specific metrics, pricing and eligibility. Replace unsourced figures with labeled hypothetical calculations or primary sources. Do not manufacture experience, customer testimonials, tests, credentials or publication dates.
- P1: paid Markdown links should carry sponsored/nofollow; qualify only identified commercial destinations while preserving exact URL and existing rel. An Astro 7 build hook qualifies known commercial anchors in emitted article HTML, including raw HTML, without replacing the Markdown processor. Built output must be tested.
- P1: review rights and originality against external sources and verify image licenses with owner; repo-only similarity is not a plagiarism check.
- P2: distinguish first-person experience from research, add source links and substantive examples, and review links to own products separately. Avoid keyword stuffing or mass cosmetic rewrites.

## Article-level screening

Words are approximate; external URLs include promotional links. Risk flag counts are heuristic and can include warnings/cautions, so they are not policy violations. Status indicates whether this initial batch addressed some claims, not full verification.

| Article slug | Words | External URL occurrences | Risk phrase lines | Explicit /blog/ Markdown links | Initial action |
|---|---:|---:|---:|---|---|
| affiliate-marketing-vs-digital-products | 1208 | 0 | 2 | Yes | Targeted claim revision; verify |
| common-mistakes-making-money-online | 1168 | 0 | 0 | Yes | Manual review pending |
| side-hustle-to-full-time-income | 1094 | 0 | 0 | Yes | Manual review pending |
| automation-tools-earn-while-you-sleep | 933 | 0 | 2 | No | Targeted claim revision; verify |
| selling-without-inventory | 1398 | 2 | 2 | Yes | Manual review pending |
| digital-marketing-financial-freedom | 943 | 0 | 7 | Yes | Manual review pending |
| build-email-list-that-makes-money | 1921 | 2 | 1 | No | Manual review pending |
| turn-content-into-daily-income | 1191 | 0 | 2 | No | Manual review pending |
| creating-your-first-digital-product | 733 | 0 | 2 | Yes | Manual review pending |
| best-traffic-sources-passive-income | 1376 | 0 | 12 | No | Manual review pending |
| best-platforms-sell-digital-products | 2131 | 1 | 1 | Yes | Manual review pending |
| digital-vs-physical-products | 745 | 0 | 2 | Yes | Manual review pending |
| high-converting-product-pages | 1089 | 0 | 1 | No | Manual review pending |
| find-winning-products-free-tools | 1555 | 0 | 1 | No | Manual review pending |
| pricing-digital-products | 1092 | 0 | 0 | Yes | Manual review pending |
| start-dropshipping-0-inventory | 770 | 0 | 0 | Yes | Targeted claim revision; verify |
| dropshipping-mistakes-to-avoid | 1289 | 0 | 1 | Yes | Manual review pending |
| what-is-dropshipping | 840 | 0 | 1 | Yes | Manual review pending |
| digital-products-financial-freedom | 904 | 0 | 4 | Yes | Targeted claim revision; verify |
| free-vs-paid-learning | 875 | 0 | 0 | No | Manual review pending |
| personal-branding-make-money-online | 960 | 0 | 0 | No | Manual review pending |
| 7-free-online-income-systems | 1122 | 1 | 2 | Yes | Manual review pending |
| overcome-fear-starting-online-business | 1166 | 0 | 0 | No | Manual review pending |
| stay-consistent-slow-results | 1109 | 0 | 1 | No | Manual review pending |
| scaling-income-without-burnout | 1235 | 0 | 2 | No | Manual review pending |
| time-management-low-resources | 1263 | 0 | 0 | No | Manual review pending |
| entrepreneurs-financial-mindset | 1342 | 0 | 5 | No | Manual review pending |
| discipline-in-online-income | 984 | 0 | 5 | No | Manual review pending |
| why-people-fail-online | 932 | 0 | 1 | No | Manual review pending |
| why-instant-response-is-the-new-standard-in-online-sales | 1542 | 2 | 0 | Yes | Manual review pending |
| systeme-io-affiliate-program-guide-2026 | 1371 | 2 | 2 | Yes | Manual review pending |
| how-to-write-youtube-scripts-with-ai | 1341 | 4 | 0 | No | Manual review pending |
| setting-up-an-amazon-affiliate-website | 1147 | 5 | 0 | No | Targeted claim revision; verify |
| how-digital-products-support-financial-freedom | 1216 | 0 | 5 | Yes | Manual review pending |
| how-to-spot-a-scam-red-flags-in-make-money-online-offers | 871 | 0 | 1 | Yes | Manual review pending |
| how-to-use-pinterest-to-drive-traffic-to-your-online-store | 761 | 1 | 0 | No | Manual review pending |
| best-black-friday-website-and-ecommerce-deals-2026 | 1297 | 1 | 1 | No | Manual review pending |
| hostgator-hosting-plans-review-2026 | 1327 | 1 | 0 | No | Manual review pending |
| best-hr-software-for-small-businesses | 1788 | 0 | 0 | No | Manual review pending |
| business-wireless-plans-for-small-business | 1773 | 0 | 0 | No | Manual review pending |
| what-is-global-payroll | 3060 | 0 | 0 | No | Manual review pending |
| pick-your-passive-income-stream | 2159 | 2 | 9 | Yes | Manual review pending |
| make-money-creating-content | 2118 | 1 | 2 | Yes | Manual review pending |
| how-to-use-beacons-to-make-money-in-digital-marketing | 2011 | 5 | 0 | Yes | Manual review pending |
| high-income-skills-90-days | 1460 | 0 | 1 | No | Manual review pending |
| the-ultimate-strategy-to-make-money-with-printify-this-holiday-season | 2200 | 15 | 3 | No | Manual review pending |
| why-printify-is-the-easiest-way-to-launch-a-product-business | 1624 | 2 | 1 | No | Targeted claim revision; verify |
| why-skool-is-the-best-community-monetization-platform | 976 | 1 | 0 | No | Manual review pending |

## Validation before merge

The initial legacy rehype configuration failed under Astro 7's default Sätteri processor. It was replaced with a dependency-free static build hook; new checks are required.

- Run technical/SEO/performance and editorial validation. Verify generated bylines, sponsored link attributes, no lost URLs and no dynamic ads on trust pages.
- Preview pages on mobile and desktop. Review ad-to-content balance with real ads, ensure ads do not mimic navigation, check privacy and consent settings with user.
- Review remaining articles one by one against primary documentation, permissions, and evidence. No change to main until explicit approval.

## Finance primary references

- https://wise.com/help/articles/2978049/where-can-i-use-wise
- https://wise.com/help/articles/2897226/what-is-a-wise-account

## Official guidance

- https://support.google.com/adsense/answer/7299563
- https://support.google.com/adsense/answer/2660562
- https://support.google.com/adsense/answer/13554116
- https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links
