---
description: Feature FT-010 - order email notifications.
status: draft
lifecycle: planned
---
# FT-010 Order Email Notifications

## Current MVP Boundary

The current slice sends one separate payment-confirmation email to the order contact after native Medusa Admin records the verified incoming transfer. It includes the permanent owner-only `/orders/:id` link. Delivery requires a configured mail provider. A successful send and a committed payment are verified independently.

## Use Cases

- Payment confirmation uses the committed capture for the correct order. Repeated notifications must suppress duplicate emails.
- Pending-order and general status-change messages remain planned. Payment-failure messages require a provider error in the deferred FT-009 profile.

## Acceptance Criteria

- Covers REQ-027.
- Verify the recipient, owner-only order link, one confirmation after committed payment, duplicate suppression and delivery failure handling. Mail failures preserve the payment state.

## Edge Cases & Failure Modes

- Email provider is unavailable.
- Repeated native capture events may arrive for the same order. Email idempotency is scoped to the order and confirmation template.
- Order status changes repeatedly.

## Test Strategy Pointers

- Integration: event-to-email trigger boundaries.
- Unit/integration: duplicate trigger suppression where needed.

## Source Artifacts

- [.memory-bank/prd.md](../prd.md)
- [.memory-bank/contracts/boundary-map.md](../contracts/boundary-map.md)

## SDD Design Gate

- Global `/spec-design` gate is complete; verify it before task decomposition.
- Global backbone links: [.memory-bank/architecture/system-architecture.md](../architecture/system-architecture.md), [.memory-bank/contracts/api-guidelines.md](../contracts/api-guidelines.md), [.memory-bank/states/order-payment-inventory.md](../states/order-payment-inventory.md).
- Run `/prd-to-tasks FT-010`; it owns feature-level SDD design before task slicing and will set `spec_design_status: complete|not_required|blocked`.
- Design focus: notification event boundaries, provider choice, duplicate prevention.
- Use standalone `/spec-improve FT-010` only for repair/refresh without creating or updating task records.
