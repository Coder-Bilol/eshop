---
description: Epic EP-004 - payments and notifications.
status: draft
lifecycle: planned
---
# EP-004 Payments And Notifications

## Value

Send the buyer a separate confirmation after manual payment is recorded in Medusa Admin. Optional future FT-009 adds ЮKassa methods, verified webhooks, provider retry and return handling.

## Source Artifacts

- [.memory-bank/prd.md](../prd.md)
- [.memory-bank/states/lifecycle-map.md](../states/lifecycle-map.md)
- [.memory-bank/contracts/boundary-map.md](../contracts/boundary-map.md)
- [.memory-bank/invariants.md](../invariants.md)

## Features

- [FT-009 ЮKassa Payment Webhook Return](../features/FT-009-yookassa-payment-webhook-return.md)
- [FT-010 Order Email Notifications](../features/FT-010-order-email-notifications.md)

## Success Metrics

- ЮKassa card, СБП, and SberPay payment paths exist.
- Payment status is updated from webhook, not return page.
- Duplicate webhook events do not create duplicate orders or invalid transitions.
- Email notifications fire for required order/payment events.

## Acceptance Criteria

- Covers REQ-027 for email and REQ-023 through REQ-026 for the deferred provider profile.
- Payment correctness and idempotency are verified.

## Constraints / Invariants

- A verified webhook is authoritative only in the optional provider profile.
- Return page is not authoritative.
- Payment tasks are high-risk and likely T3.
