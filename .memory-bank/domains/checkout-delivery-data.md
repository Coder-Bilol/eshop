---
description: FT-006 checkout contact, delivery option, tariff, and transient handoff data specification.
status: active
owner: prd-to-tasks
last_updated: 2026-10-04
source_of_truth:
  - .memory-bank/tech-specs/FT-006-checkout-delivery-methods.md
  - .memory-bank/architecture/checkout-delivery-runtime.md
  - .memory-bank/contracts/checkout-delivery-api.md
  - .memory-bank/architecture/system-architecture.md
---
# Checkout Delivery Data

## Input Data

FT-006 accepts the following checkout input for an authenticated buyer:

| Field | Rule |
|---|---|
| `name` | Required; backend-normalized and safe-length-bounded. |
| `email` | Required; backend-normalized and safe-length-bounded. |
| `phone` | Required; backend-normalized and safe-length-bounded. |
| `city` | Required for every delivery method; backend-normalized and safe-length-bounded. |
| `address` | Required for `city_courier` and `transport_company`; not required for `pickup`. |
| `comment` | Optional; backend-normalized and safe-length-bounded when supplied. |
| `delivery_method` | Stable ID: `pickup`, `city_courier`, or `transport_company`. |
| `payment_method` | Stable current-MVP ID: `personal_request`; not a provider rail. |

Normalization occurs before length checks. Exact numeric safe limits are an
implementation-level assumption because BR-002 intentionally did not select
field-by-field numbers; execution must choose bounded values, cover boundaries in
tests, and keep them server-side.

## Delivery Option Data

Medusa Admin / Shipping Options owns configured delivery-option availability and
tariff truth. The initial local configuration is:

| ID | Amount | Currency | Position |
|---|---:|---|---:|
| `pickup` | 0 | RUB | 1 |
| `city_courier` | 500 | RUB | 2 |
| `transport_company` | 700 | RUB | 3 |

Native Medusa product prices, cart lines, shipping options, orders and payment collections use **major RUB** (e.g. `123.45` rubles). Project storefront DTOs for prices, tariffs and `manual_transfer.amount` use **integer kopecks** (`12345` for the same sum). Convert once at the API boundary and display two fractional digits for the transfer. Native Admin and the buyer must show the same payable total, including delivery. Values that cannot be represented in kopecks must fail validation.

Before rollout reconcile existing catalog prices, shipping tariffs and saved order/collection totals with the intended RUB prices. Numeric magnitude alone cannot distinguish units. Any production data correction requires its own verified scope. Existing orders without verifiable transfer instructions direct the owner to the shop.

## Validated Handoff

The successful validation result is a transient snapshot containing normalized
contact fields, applicable city/address/comment, selected stable delivery ID,
resolved RUB tariff, and selected payment ID.

- FT-007 consumes the checkout snapshot for its pending-order boundary.
- FT-007 persists `personal_request` with the pending order. Deferred FT-009
  defines its own provider selection rather than reinterpreting this value.
- FT-006 does not persist the snapshot as an order or custom durable record.
- FT-006 does not include provider payment identifiers or payment credentials.

Exact downstream transport and persistence remain owned by FT-007. FT-009 owns
its future provider-specific contract; this feature does not predefine it.

## Data Invariants

- Only the three stable delivery IDs are accepted.
- Delivery order is always pickup, city courier, transport company.
- A method unavailable in Medusa Shipping Options cannot be silently replaced
  by a hardcoded tariff.
- Pickup does not require an address; courier and transport company do.
- No order, inventory reservation, payment attempt, or provider state is created
  by FT-006.
