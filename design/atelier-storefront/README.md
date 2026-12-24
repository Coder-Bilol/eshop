# Eshop · Frame the light

Recovered from the original redesign on December 22, using the saved five-screen preview and the previous implementation context. The actual Next storefront is in apps/storefront. This is a local restoration, not a production deployment.

Warm paper, ink and terracotta, original architectural curtain imagery, early catalog access, material index, fitting guide. The same surfaces continue through product choices, cart, sign-in and checkout.

References: X8 Eyewear (clear navigation and transitions), Tamannaah (predictive product/category search), Bucks Sauce (short settling motion), This That Place (guest browsing and early products), Beauty In Stem (visual depth). Some live animation details were not independently accessible during the original research. The storefront keeps native scrolling, static images, reduced-motion support and no idle canvas loops. Search starts at two trimmed characters, debounces requests and cancels outdated searches. Existing backend catalog and pricing, cart variants, login boundary and payment logic are retained.

See design/preview/README.md for a local fixture preview. Actual production auth, payment and database are deliberately not connected in the fixture.
