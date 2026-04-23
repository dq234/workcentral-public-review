# Coworking Inventory Model Decision — Model A

**Date**: 2026-02-14  
**Decision**: **MODEL A — Coworking Seat Reservations (Calendar-Bound, Inventory-Aware)**

---

## Phase 0 Evidence

### 0.1 Inventory Truth

| Source | Table | Column | Evidence |
|--------|-------|--------|----------|
| **Static capacity** | `workspace_locations` | `capacity` | Alaka=100, Ogunlana=80, Ilupeju=120, VI=150, Lekki=200, Ikeja=100, Ikoyi=120 |
| **Dedicated desks** | `coworking_dedicated_desks` | per-desk rows | Table exists, 0 rows provisioned |
| **Dynamic daily** | None | — | No daily availability tracking existed |

### 0.2 Booking Truth

| Path | Table | Calendar-Bound? |
|------|-------|----------------|
| Pass checkout | `coworking_access_orders` | `start_at`/`end_at` columns exist but were **NULL** for 6/7 orders |
| Entitlements | `coworking_day_pass_entitlements` | `valid_from`/`valid_to` exist, 0 rows |
| Meeting/Training rooms | `resource_bookings` | Yes (different service) |

**Critical gap**: `selectedDate` was sent from checkout UI but **ignored** by `cw-init-payment` edge function.

### 0.3 Product Types

| Code | Name | Duration |
|------|------|----------|
| `hour` | Hourly Pass | 1 hour |
| `day` | Day Pass | 1 day |
| `week` | Week Pass | 7 days |
| `month` | Monthly Membership | 1 month |

---

## Why Model A

1. **Capacity is finite** (80–200 seats per hub) — overselling is unacceptable for physical seats
2. `coworking_access_orders` already has `start_at`/`end_at` — just needed population
3. Single table as SSOT (no dual-truth with resource_bookings)
4. `workspace_locations.capacity` = authoritative seat count
5. Advisory locks prevent race conditions on popular dates

## Why NOT Model B or C

- **Model B** (Entitlement + Reservation Ledger): Unnecessary complexity; entitlements table has 0 rows and adds a second truth layer
- **Model C** (Entitlement Only): Rejected because capacity is limited and hub ops requires occupancy visibility

---

## Implementation

| Component | What |
|-----------|------|
| `get_coworking_availability` RPC | Returns total_capacity, reserved_count, available_count per location+date |
| `create_coworking_reservation_atomic` RPC | Advisory-locked atomic reservation with capacity enforcement |
| `cw-init-payment` edge function | Now consumes `selectedDate` + `quantity`, checks capacity before order creation, sets `start_at`/`end_at` |
| `useCoworkingAvailability` hook | Frontend hook calling RPC |
| `CoworkingDateStep` component | Shows "X of Y seats available" badge after date selection |
| `coworking_access_orders.quantity` column | Added (default 1) |
