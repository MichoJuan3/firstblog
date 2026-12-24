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
| common-mistakes-making-money-online | 1168 | 0 | 0 | Yes | Individual editorial revision completed; validation pending |
| side-hustle-to-full-time-income | 1094 | 0 | 0 | Yes | Individual editorial revision completed; validation pending |
| automation-tools-earn-while-you-sleep | 933 | 0 | 2 | No | Targeted claim revision; verify |
| selling-without-inventory | 1398 | 2 | 2 | Yes | Individual editorial revision completed; validation pending |
| digital-marketing-financial-freedom | 943 | 0 | 7 | Yes | Individual editorial revision completed; validation pending |
| build-email-list-that-makes-money | 1921 | 2 | 1 | No | Individual editorial revision completed; validation pending |
| turn-content-into-daily-income | 1191 | 0 | 2 | No | Individual editorial revision completed; validation pending |
| creating-your-first-digital-product | 733 | 0 | 2 | Yes | Individual editorial revision completed; validation pending |
| best-traffic-sources-passive-income | 1376 | 0 | 12 | No | Individual editorial revision completed; validation pending |
| best-platforms-sell-digital-products | 2131 | 1 | 1 | Yes | Individual editorial revision completed; validation pending |
| digital-vs-physical-products | 745 | 0 | 2 | Yes | Individual editorial revision completed; validation pending |
| high-converting-product-pages | 1089 | 0 | 1 | No | Individual editorial revision completed; validation pending |
| find-winning-products-free-tools | 1555 | 0 | 1 | No | Individual editorial revision completed; validation pending |
| pricing-digital-products | 1092 | 0 | 0 | Yes | Individual editorial revision completed; validation pending |
| start-dropshipping-0-inventory | 770 | 0 | 0 | Yes | Targeted claim revision; verify |
| dropshipping-mistakes-to-avoid | 1289 | 0 | 1 | Yes | Individual editorial revision completed; validation pending |
| what-is-dropshipping | 840 | 0 | 1 | Yes | Individual editorial revision completed; validation pending |
| digital-products-financial-freedom | 904 | 0 | 4 | Yes | Targeted claim revision; verify |
| free-vs-paid-learning | 875 | 0 | 0 | No | Individual editorial revision completed; validation pending |
| personal-branding-make-money-online | 960 | 0 | 0 | No | Individual editorial revision completed; validation pending |
| 7-free-online-income-systems | 1122 | 1 | 2 | Yes | Individual editorial revision completed; validation pending |
| overcome-fear-starting-online-business | 1166 | 0 | 0 | No | Individual editorial revision completed; validation pending |
| stay-consistent-slow-results | 1109 | 0 | 1 | No | Individual editorial revision completed; validation pending |
| scaling-income-without-burnout | 1235 | 0 | 2 | No | Individual editorial revision completed; validation pending |
| time-management-low-resources | 1263 | 0 | 0 | No | Individual editorial revision completed; validation pending |
| entrepreneurs-financial-mindset | 1342 | 0 | 5 | No | Individual editorial revision completed; validation pending |
| discipline-in-online-income | 984 | 0 | 5 | No | Individual editorial revision completed; validation pending |
| why-people-fail-online | 932 | 0 | 1 | No | Individual editorial revision completed; validation pending |
| why-instant-response-is-the-new-standard-in-online-sales | 1542 | 2 | 0 | Yes | Individual editorial revision completed; validation pending |
| systeme-io-affiliate-program-guide-2026 | 1371 | 2 | 2 | Yes | Individual editorial revision completed; validation pending |
| how-to-write-youtube-scripts-with-ai | 1341 | 4 | 0 | No | Individual editorial revision completed; validation pending |
| setting-up-an-amazon-affiliate-website | 1147 | 5 | 0 | No | Targeted claim revision; verify |
| how-digital-products-support-financial-freedom | 1216 | 0 | 5 | Yes | Individual editorial revision completed; validation pending |
| how-to-spot-a-scam-red-flags-in-make-money-online-offers | 871 | 0 | 1 | Yes | Individual editorial revision completed; validation pending |
| how-to-use-pinterest-to-drive-traffic-to-your-online-store | 761 | 1 | 0 | No | Individual editorial revision completed; validation pending |
| best-black-friday-website-and-ecommerce-deals-2026 | 1297 | 1 | 1 | No | Individual editorial revision completed; validation pending |
| hostgator-hosting-plans-review-2026 | 1327 | 1 | 0 | No | Individual editorial revision completed; validation pending |
| best-hr-software-for-small-businesses | 1788 | 0 | 0 | No | Individual editorial revision completed; validation pending |
| business-wireless-plans-for-small-business | 1773 | 0 | 0 | No | Individual editorial revision completed; validation pending |
| what-is-global-payroll | 3060 | 0 | 0 | No | Individual editorial revision completed; validation pending |
| pick-your-passive-income-stream | 2159 | 2 | 9 | Yes | Individual editorial revision completed; validation pending |
| make-money-creating-content | 2118 | 1 | 2 | Yes | Individual editorial revision completed; validation pending |
| how-to-use-beacons-to-make-money-in-digital-marketing | 2011 | 5 | 0 | Yes | Individual editorial revision completed; validation pending |
| high-income-skills-90-days | 1460 | 0 | 1 | No | Individual editorial revision completed; validation pending |
| the-ultimate-strategy-to-make-money-with-printify-this-holiday-season | 2200 | 15 | 3 | No | Individual editorial revision completed; validation pending |
| why-printify-is-the-easiest-way-to-launch-a-product-business | 1624 | 2 | 1 | No | Targeted claim revision; verify |
| why-skool-is-the-best-community-monetization-platform | 976 | 1 | 0 | No | Individual editorial revision completed; validation pending |

## Validation before merge

The initial legacy rehype configuration failed under Astro 7's default Sätteri processor. It was replaced with a dependency-free static build hook; new checks are required.

- Run technical/SEO/performance and editorial validation. Verify generated bylines, sponsored link attributes, no lost URLs and no dynamic ads on trust pages.
- Preview pages on mobile and desktop. Review ad-to-content balance with real ads, ensure ads do not mimic navigation, check privacy and consent settings with user.
- The 42 remaining articles have received an individual editorial revision; complete the evidence and permissions checks listed below before merge. No change to main until explicit approval.

## Finance primary references

- https://wise.com/help/articles/2978049/where-can-i-use-wise
- https://wise.com/help/articles/2897226/what-is-a-wise-account

## Official guidance

- https://support.google.com/adsense/answer/7299563
- https://support.google.com/adsense/answer/2660562
- https://support.google.com/adsense/answer/13554116
- https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links

## Individual follow-up — 2026-12-23

42 remaining articles revised individually. Existing slugs, authors, publication dates and every original matched URL occurrence (HTTP(S) literals and Markdown link/image targets; 109 combined matches) were compared against the branch baseline and preserved. No affiliate components, tracking IDs, worker configuration, layouts or workflows are changed in this follow-up. Substantive revisions receive an updatedDate. Review examples are explicitly hypothetical unless attributed to existing publisher-reported data.

| Article (existing slug) | Specific editorial addition |
| --- | --- |
| common-mistakes-making-money-online | A beginner's four-week decision log |
| side-hustle-to-full-time-income | A transition worksheet |
| selling-without-inventory | Order-level cash-flow example |
| digital-marketing-financial-freedom | A realistic digital marketing portfolio |
| build-email-list-that-makes-money | Test one welcome sequence |
| turn-content-into-daily-income | Separate traffic from income |
| creating-your-first-digital-product | Before publishing: a delivery acceptance test |
| best-traffic-sources-passive-income | Set a channel-specific stopping rule |
| best-platforms-sell-digital-products | Test before launch |
| digital-vs-physical-products | Compare the same sale price |
| high-converting-product-pages | An evidence-based product page checklist |
| find-winning-products-free-tools | Score three candidates |
| pricing-digital-products | A contribution-based price test |
| dropshipping-mistakes-to-avoid | Check the order before scaling |
| what-is-dropshipping | A cash-flow test before launch |
| free-vs-paid-learning | Compare a course against a real task |
| personal-branding-make-money-online | Build a proof-based positioning statement |
| 7-free-online-income-systems | Choose one model using a budget |
| overcome-fear-starting-online-business | Run a reversible experiment |
| stay-consistent-slow-results | Set a review date and a stopping rule |
| scaling-income-without-burnout | A delegation decision checklist |
| time-management-low-resources | A sample two-hour work block |
| entrepreneurs-financial-mindset | Use a simple break-even worksheet |
| discipline-in-online-income | A weekly practice example |
| why-people-fail-online | Use evidence, not survivor stories |
| why-instant-response-is-the-new-standard-in-online-sales | Measure resolution, not just speed |
| systeme-io-affiliate-program-guide-2026 | Verify commissions and payout eligibility |
| how-to-write-youtube-scripts-with-ai | Fact-check and rights checklist |
| how-digital-products-support-financial-freedom | Calculate break-even before selling |
| how-to-spot-a-scam-red-flags-in-make-money-online-offers | Verify the offer before sending money |
| how-to-use-pinterest-to-drive-traffic-to-your-online-store | Measure store visits instead of impressions |
| best-black-friday-website-and-ecommerce-deals-2026 | Compare the full subscription cost |
| hostgator-hosting-plans-review-2026 | Documented tiers, renewal and selection test |
| best-hr-software-for-small-businesses | Trial a workflow with sample employee records |
| business-wireless-plans-for-small-business | Compare quotes using the same usage scenario |
| what-is-global-payroll | Test one payroll cycle without real personal data |
| pick-your-passive-income-stream | A measurement sheet for your own test |
| make-money-creating-content | Choose a monetization method with clear boundaries |
| how-to-use-beacons-to-make-money-in-digital-marketing | Test the page before sending traffic |
| the-ultimate-strategy-to-make-money-with-printify-this-holiday-season | Late-season order and cash-flow check |
| high-income-skills-90-days | A portfolio-based 90-day assessment |
| why-skool-is-the-best-community-monetization-platform | Estimate the fee break-even |

### Remaining human evidence and policy review

- Verify current provider checkout, geographic eligibility, payout rules and actual product features; documentation-based comparisons are not hands-on tests. Obtain original analytics exports and rights/permissions for publisher-supplied assets. No experience, earnings or affiliation approval is inferred from editorial text.
- The existing smartlink in make-money-creating-content is preserved as requested, explicitly labeled as a variable sponsored redirect. Its destination remains unverified: do not approve it for AdSense production until the publisher verifies all destinations and applicable policies, or authorizes restricting/removing the placement. No ad clicks were generated.
- Recheck seasonal pricing, holiday deadlines and promotions before reusing old offers, and verify displayed ad-to-content ratio and consent behavior in preview.
- Existing URL preservation is a syntactic comparison, not a test of live network destinations, tracking attribution or affiliate conversions. GitHub Actions and manual preview remain required. No merge to main.

## Final preview checks — 2026-12-23

Cloudflare branch preview observed at `/blog/make-money-creating-content/`: updated byline, editorial disclosure, and two separately labeled Amazon affiliate placements (300 px sidebar, 970 px footer), sponsored/nofollow rel attributes, and no document horizontal overflow at 1363 px. Cover loaded. Reject Optional dismissed the consent banner; affiliate placements remained visible (this alone is not proof of tracking consent compliance). No ad links clicked. Smartlink anchor remains sponsored and explicitly identified as a variable redirect; actual destinations must be checked through the network dashboard, not by generating paid clicks. The publisher must authorize any temporary suspension of that placement. Historical analytics claims remain publisher-reported pending original export; asset ownership/licenses cannot be established by file inspection.

Added isolated Chromium mobile/desktop checks on the local build for three representative articles and six trust pages, with external traffic blocked and deterministic affiliate fixtures, plus a cover-file inventory for all articles. Test results are tracked in GitHub Actions; this does not simulate real destination attribution or establish image licenses. Main remains untouched.

## Temporary Smartlink suspension — 2026-12-23

The single variable redirect placement on `/blog/make-money-creating-content/` is temporarily disabled on the audit branch only, following the publisher's go-ahead. Its exact URL remains in the article source as a non-interactive comment for future authorized reactivation; the visible call-to-action is replaced with an explanatory notice. No other affiliate link, tracking identifier, advertising component or network configuration has been changed, and no paid click was generated. Added static checks across built articles and mobile/desktop browser checks for the absence of the active link and presence of the notice. The publisher must verify the network's destinations and terms before explicitly authorizing reactivation. Historical analytics exports and image licensing evidence remain outstanding. Main is not merged.
