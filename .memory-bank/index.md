---
description: Главная карта знаний проекта (table of contents) для агентов.
status: active
---
# Memory Bank Index

## Навигация

- [Storefront editorial v2](../design/atelier-storefront/README.md): визуальная композиция, референсы и локальная проверка витрины; контракты каталога/авторизации/заказа неизменны.

- [DEPLOYMENT-WINDOWS.md](../DEPLOYMENT-WINDOWS.md): дополнительный локальный Docker Desktop runbook — PowerShell, сборки, миграции, seed, backup и диагностика.

- [.memory-bank/constitution.md](constitution.md): Project Constitution — top governing policy for agents.
- [.memory-bank/mbb/index.md](mbb/index.md): Правила ведения Memory Bank (MBB).
- [.memory-bank/roles/orchestrator.md](roles/orchestrator.md): Orchestrator role contract.
- [.memory-bank/roles/worker.md](roles/worker.md): Worker role contracts.
- [.memory-bank/product.md](product.md): Продукт (C4 L1).
- [.memory-bank/requirements.md](requirements.md): Требования + RTM.
- [.memory-bank/epics/index.md](epics/index.md): Эпики (C4 L2) и ссылки на EP-*.
- [.memory-bank/features/index.md](features/index.md): Фичи (C4 L3) и ссылки на FT-*.
- [.memory-bank/tasks/index.json](tasks/index.json): Authoritative JSON task record index.
- [.memory-bank/tasks/plans/index.md](tasks/plans/index.md): Feature implementation plan router.
- [.memory-bank/tasks/plans/IMPL-FT-006.md](tasks/plans/IMPL-FT-006.md): FT-006 implementation waves and current scheduler closure/evidence reconciliation.
- [.memory-bank/tasks/plans/IMPL-FT-007.md](tasks/plans/IMPL-FT-007.md): FT-007 implementation waves and TASK-050..TASK-052 handoff.
- [.memory-bank/tasks/plans/IMPL-FT-008.md](tasks/plans/IMPL-FT-008.md): FT-008 lifecycle/Admin implementation waves and TASK-054..TASK-057 handoff.
- [.memory-bank/schemas/task.schema.json](schemas/task.schema.json): JSON schema for task records.
- [.memory-bank/workflows/index.md](workflows/index.md): Workflow policy router.
- [.memory-bank/workflows/tier-policy.md](workflows/tier-policy.md): Tier policy for TASK routing and protocol depth.

- [.memory-bank/spec-index.md](spec-index.md): Pure SDD spec registry and planned-spec index.
- [.memory-bank/spec-backbone.md](spec-backbone.md): Pre-PRD framing status and global backbone state for `/prd` and `/spec-design`.
- [.memory-bank/architecture/system-architecture.md](architecture/system-architecture.md): Global architecture backbone and source-of-truth/module/storage/deployment guardrails.
- [.memory-bank/architecture/cart-runtime.md](architecture/cart-runtime.md): FT-003 cart architecture, component contracts, runtime/deployment, and event model.
- [.memory-bank/architecture/auth-runtime.md](architecture/auth-runtime.md): FT-004 Medusa Auth/Customer runtime, Google/VK providers, session, and persistence boundaries.
- [.memory-bank/architecture/checkout-delivery-runtime.md](architecture/checkout-delivery-runtime.md): FT-006 authenticated checkout validation runtime, Shipping Options source, and downstream handoffs.
- [.memory-bank/architecture/pending-order-runtime.md](architecture/pending-order-runtime.md): FT-007 pending-order creation, reservation, idempotency, and compensation runtime.
- [.memory-bank/architecture/order-lifecycle-admin-runtime.md](architecture/order-lifecycle-admin-runtime.md): FT-008 native Admin lifecycle, locking, projection, refund, and metadata-guard runtime.
- [.memory-bank/contracts/api-guidelines.md](contracts/api-guidelines.md): Shared storefront/backend HTTP API guardrails.
- [.memory-bank/contracts/cart-api-data-contract.md](contracts/cart-api-data-contract.md): FT-003 cart REST and boundary payload contract.
- [.memory-bank/contracts/cart-access-security.md](contracts/cart-access-security.md): FT-003 cart ownership, access, credential, and safety contract.
- [.memory-bank/contracts/auth-session-security.md](contracts/auth-session-security.md): FT-004 callback, session, identity, redirect, privacy, and abuse-control contract.
- [.memory-bank/contracts/checkout-delivery-api.md](contracts/checkout-delivery-api.md): FT-006 logical checkout validation API, stable IDs, errors, and handoff semantics.
- [.memory-bank/contracts/pending-order-api.md](contracts/pending-order-api.md): FT-007 authenticated pending-order API and idempotency/error contract.
- [.memory-bank/contracts/order-lifecycle-admin-api.md](contracts/order-lifecycle-admin-api.md): FT-008 internal native-event projection, cumulative refund, and protected-metadata contract.
- [.memory-bank/contracts/wishlist-api-security.md](contracts/wishlist-api-security.md): FT-005 authenticated wishlist API, ownership, idempotency, and privacy contract.
- [.memory-bank/states/order-payment-inventory.md](states/order-payment-inventory.md): Authoritative order, payment, inventory, and cart lifecycle guardrails.
- [.memory-bank/states/cart-ownership-merge.md](states/cart-ownership-merge.md): FT-003 cart ownership and merge lifecycle.
- [.memory-bank/states/customer-auth-session.md](states/customer-auth-session.md): FT-004 OAuth, customer session, cart handoff, checkout gate, and logout lifecycle.
- [.memory-bank/states/checkout-delivery-validation.md](states/checkout-delivery-validation.md): FT-006 checkout validation and unavailable-delivery recovery lifecycle.
- [.memory-bank/states/pending-order-inventory-lifecycle.md](states/pending-order-inventory-lifecycle.md): FT-007 pending-payment, reservation, compensation, and expiry lifecycle.
- [.memory-bank/states/order-lifecycle-admin.md](states/order-lifecycle-admin.md): FT-008 Admin-authoritative lifecycle, cumulative refund, and transition guards.
- [.memory-bank/states/index.md](states/index.md): Router for lifecycle and state specifications.
- [.memory-bank/domains/cart-merge-data.md](domains/cart-merge-data.md): FT-003 Medusa cart and merge-journal data specification.
- [.memory-bank/domains/wishlist-data.md](domains/wishlist-data.md): FT-005 PostgreSQL wishlist record, uniqueness, ownership, and product visibility specification.
- [.memory-bank/domains/checkout-delivery-data.md](domains/checkout-delivery-data.md): FT-006 checkout fields, delivery options, tariffs, payment IDs, and transient snapshot data.
- [.memory-bank/domains/pending-order-inventory-data.md](domains/pending-order-inventory-data.md): FT-007 pending-order and reservation data ownership.
- [.memory-bank/domains/order-lifecycle-admin-data.md](domains/order-lifecycle-admin-data.md): FT-008 native lifecycle projection and protected workflow metadata.
- [.memory-bank/tech-specs/FT-001-catalog-browsing-filtering-search.md](tech-specs/FT-001-catalog-browsing-filtering-search.md): Feature-local catalog browsing/filtering/search design for FT-001.
- [.memory-bank/tech-specs/FT-002-product-detail-variant-selection.md](tech-specs/FT-002-product-detail-variant-selection.md): Feature-local product detail and variant/SKU selection design for FT-002.
- [.memory-bank/tech-specs/FT-003-guest-cart-persistence-merge.md](tech-specs/FT-003-guest-cart-persistence-merge.md): Feature-local guest cart persistence and authenticated merge design.
- [.memory-bank/tech-specs/FT-004-oauth-login-before-payment.md](tech-specs/FT-004-oauth-login-before-payment.md): Feature-local Google/VK ID login, session, cart handoff, and checkout gate design.
- [.memory-bank/tech-specs/FT-005-authenticated-wishlist.md](tech-specs/FT-005-authenticated-wishlist.md): Feature-local authenticated product favorites and storefront wishlist design.
- [.memory-bank/tech-specs/FT-006-checkout-delivery-methods.md](tech-specs/FT-006-checkout-delivery-methods.md): Feature-local authenticated checkout, delivery tariffs, validation, and downstream handoff design.
- [.memory-bank/tech-specs/FT-007-pending-order-inventory-reservation.md](tech-specs/FT-007-pending-order-inventory-reservation.md): Feature-local pending-order and inventory-reservation design.
- [.memory-bank/tech-specs/FT-008-order-lifecycle-admin-visibility.md](tech-specs/FT-008-order-lifecycle-admin-visibility.md): Feature-local native Admin lifecycle and visibility design.
- [.memory-bank/tech-specs/FT-011-windows-native-local-development.md](tech-specs/FT-011-windows-native-local-development.md): Feature-local Windows-native local development runtime and scaffold design for FT-011.
- [.memory-bank/prd.md](prd.md): Clarified Product Requirements Document.
- [.memory-bank/user-scenarios.md](user-scenarios.md): User scenarios and architecture implications when created by `/spec-init` or `/spec-design`.
- [.memory-bank/domains/core-domain.md](domains/core-domain.md): Core domain framing for product decomposition.
- [.memory-bank/contracts/boundary-map.md](contracts/boundary-map.md): Lightweight decomposition boundary hints.
- [.memory-bank/states/lifecycle-map.md](states/lifecycle-map.md): Lifecycle hints for order, payment, inventory, and cart.
- [.memory-bank/glossary.md](glossary.md): Общий словарь терминов и доменных значений.
- [.memory-bank/invariants.md](invariants.md): Глобальные MUST/NEVER правила.
- [.memory-bank/architecture/](architecture/): Duo + boundaries (WHAT/WHY).
- [.memory-bank/guides/](guides/): Valid HOW docs для использования, запуска и troubleshooting.
- [.memory-bank/guides/storefront-canvas-motion.md](guides/storefront-canvas-motion.md): расположение и runtime-ограничения hero canvas-анимации storefront.
- [.memory-bank/adrs/](adrs/): ADR решения.

- [.memory-bank/contracts/](contracts/): Контракты и boundary specs (prefer when present).
- [.memory-bank/states/](states/): Lifecycle/state rules (prefer when present).
- [.memory-bank/runbooks/](runbooks/): Runbooks и operational procedures.
- [.memory-bank/testing/index.md](testing/index.md): Testing strategy.
- [.memory-bank/skills/index.md](skills/index.md): Skill registry.
