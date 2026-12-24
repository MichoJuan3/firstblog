# Phase 5 — AdSense readiness audit (2026-12-23)

Baseline: production commit 1a977fa. Work on fix/adsense-final-readiness only; no merge or account submission authorized by this audit.

## Findings and remediation

- Publisher verification: existing ads.txt publisher ID and HTML meta match. Existing identifiers unchanged. Google supports meta-tag verification without ad-serving code on the homepage: https://support.google.com/adsense/answer/7584263.
- Site eligibility: ownership/control and published editorial content established locally; Google independently evaluates originality, quality and policy compliance: https://support.google.com/adsense/answer/9724.
- Consent: the previous home/article/legal templates had a local consent banner, while the blog index and affiliate directory lacked it. Consolidate the control in the shared Footer; preserve accept/reject and withdrawal via Cookie preferences. Dedicated finance pages have no BaseHead/optional tracking scripts; add privacy links without changing Wise referral URLs.
- Direct AdSense serving is paused on the audit branch, maintaining exact verification meta and ads.txt. Existing local consent is not a certified CMP, and cannot substitute for Google's requirements when personalized ads are served to EEA/UK/Swiss users: https://support.google.com/adsense/answer/13554116. Before enabling serving, configure and validate the certified CMP and its consent signals (including messaging, actual runtime network behavior, and Google account settings). Do not enable merely because the site review succeeds. Check GTM account-side tags and Auto ads, which are not visible in the repository. The paused script remains in source for authorized future integration.
- Google permits other ad networks / affiliate links subject to policy: https://support.google.com/adsense/answer/9728. Keep all existing referral IDs, dynamic ad code, routing, catalog sources and tracking IDs unchanged. The previously suspended Smartlink stays suspended. Dynamic creative resources may still load with optional Google/Impact tracking rejected; verify network-side storage, data processing and contracts. Payhip script remains unchanged pending a specific checkout/tracking review; no claim that all external tracking is blocked.
- Advertising balance: https://support.google.com/publisherpolicies/answer/11169917. Existing placements are clearly labeled and article tests show two sponsored areas; promotional directories and short landing pages warrant manual ad/content balance and Auto ads exclusions before enabling Google serving.
- Privacy disclosure updated to explain actual local controls and third-party external resources. No legal certification.
- New static build checks verify publisher ID, robots sitemap declaration and one set of consent controls on each BaseHead page. Browser test uses blocked third-party traffic to exercise accept, reject and reopen on homepage, blog and affiliate directory. Existing editorial mobile/desktop tests unchanged except expansion. No paid clicks.

## Owner checklist before Google submission

1. Confirm the AdSense account's publisher ID matches pub-1006823992160276, payment profile, identity and site status. Do not create a duplicate account.
2. Confirm all images and promotional assets are owned, licensed or authorized; archive provenance (source URL or creation, license and date).
3. Provide original historical GA4/Search Console exports if retaining publisher-reported figures. Existing articles explicitly state the limitations.
4. In AdSense > Sites, select techwemate.com; verify the existing meta tag or ads.txt and request review only on owner authorization.
5. Configure a Google-certified CMP via Privacy & messaging, e.g. Google's European regulations message with a reject choice; test geography and withdrawal, GTM tags, and Auto ads exclusions. Confirm consent signal integration before enabling any direct AdSense serving. See https://support.google.com/adsense/answer/10960768.
6. Review live ad destinations via network dashboards, not paid clicks. Verify that policies, privacy disclosures and actual processing remain aligned.
7. Ensure email contact works and monitor review status and Policy center. Approval is determined by Google, not a local test score.

All changes remain on the audit branch pending review and owner authorization.
