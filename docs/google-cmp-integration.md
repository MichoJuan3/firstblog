# Google CMP integration candidate

The European regulations message is published in the AdSense account; owner reports direct refusal, consent mode and privacy URL updated. The Ads > By site screenshot does not list TechWeMate; Auto ads state cannot be confirmed. Site review is blocked until 2026-12-29 according to the dashboard.

The normal build retains the existing site consent, affiliate links, advertising rotation and tracking integration (except that the dedicated privacy page must not load optional tags). The CMP test build requires PUBLIC_TWM_GOOGLE_CMP_TEST=true and replaces the site banner with the standard Google tag only on monetizable content routes. Default Google consent is denied before the CMP tag. No Google ad units, GA4, GTM, Payhip or Impact publisher tracking tag are loaded in this mode, while existing affiliate links, external creatives and rotation remain. External creatives are not proof of consent compliance; audit vendor calls separately. This is a transitional test mode, not a complete production consent system.

Do not enable the test build on the registered production domain until Auto ads OFF is verified and the owner approves; the AdSense loader can serve Auto ads when enabled in the account. Never click ads to test. CI aborts third-party traffic, so it verifies markup and exclusions, not the live consent message. Preview domains may not display published messages.

Before production cutover:
- Confirm the privacy URL is https://techwemate.com/privacy-policy/ and Google message buttons and consent mode settings.
- Verify Auto ads is off (including automatic experiments).
- On the registered domain, use Google's official Privacy & messaging test parameters only for internal debugging. Verify refusal, acceptance, consent revocation, geo and US message behavior.
- Agree with owner on outside-EEA/US consent strategy and separately validate GTM consent checks, GA4, Payhip, Impact vendor/attribution and dynamic creatives. Do not use previous local acceptance as Google CMP consent or automatically unlock affiliate tracking based on Google ad consent.
- Verify that privacy page remains free of consent-requiring scripts and the CMP.
- Confirm no live ad requests/placements during setup; do not merge or enable the feature until owner review and production strategy is approved.

References:
- https://support.google.com/adsense/answer/14660912
- https://support.google.com/adsense/answer/10961370
- https://support.google.com/adsense/answer/16053245
- https://support.google.com/adsense/answer/10924669
- https://support.google.com/adsense/answer/9305577
