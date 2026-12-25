# Eshop · Frame the light

Recovered from the original redesign on December 22, using the saved five-screen preview and the previous implementation context. The actual Next storefront is in apps/storefront. This is a local restoration, not a production deployment.

Warm paper, ink and terracotta, original architectural curtain imagery, early catalog access, material index, fitting guide. The same surfaces continue through product choices, cart, sign-in and checkout.

References: X8 Eyewear (clear navigation and transitions), Tamannaah (predictive product/category search), Bucks Sauce (short settling motion), This That Place (guest browsing and early products), Beauty In Stem (visual depth). Some live animation details were not independently accessible during the original research. The storefront keeps native scrolling, static images, reduced-motion support and no idle canvas loops. Search starts at two trimmed characters, debounces requests and cancels outdated searches. Existing backend catalog and pricing, cart variants, login boundary and payment logic are retained.

See design/preview/README.md for a local fixture preview. Actual production auth, payment and database are deliberately not connected in the fixture.

## Editorial v2 — December 25, 2026

Taste Skill 2.6 recommended the Feature direction from the horizon/balance/feature/threshold/catalogue shortlist (seed 287002): one large photographic subject, dark type/color sampled from the art, Public Sans with license, and a direct purchase action. The existing warm architectural image now sits beside an ink-green opening; finer material neutrals, larger shop links and a warm clay guest block continue the editorial language. Eight meaningful home sections cover the offer, dynamic collection, actual mount filters, actual material filters, one current product illustration with actual data, measuring guide, FAQ and optional sign-in. Product lists remain server-derived; no price, review, stock, delivery claim or payment/auth behavior has been invented.

References: X8 Eyewear live menu transition and black typography; Tamannaah's published interactive vertical search and live search structure; Bucks Sauce's hero/preloader and changing buy states; This That Place's live categories and first-scroll product rows; Beauty In Stem's current domain redirects to a password-protected storefront (visual effects known from published CSS Design Awards case only). Borrows interaction principles, not third-party assets or branding.

Native scroll and compositor-only, one-shot animations; local 26.8 KB variable font, responsive WebP still and SVG/CSS illustrations; no WebGL/video/preloader delays or idle RAF loop. Guest cart, wishlist authentication boundary, variant selection, APIs, backend and real payments unchanged. QA harness: `design/preview/qa-editorial-v2.cjs` (fixture plus production build; optional CHROME_PATH).

Automated fixture QA baseline: 1440×900 desktop, 390×844 mobile at 4× CPU-throttle and reduced motion. All 17 existing suites passed, production build and typecheck verified. The automated scroll measured median/p95 16.7 ms in each emulated profile; idle RAF=0, zero page errors and 5xx, no horizontal overflow, CLS below 0.001. Browser QA verifies predictive search, keyboard navigation, guest cart with exact valid fixture variant, menu Escape, filter removal and empty results. Not a physical PC/Redmi benchmark or a test of live payments/authentication.
