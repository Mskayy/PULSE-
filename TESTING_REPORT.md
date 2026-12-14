# PULSE TESTING REPORT

**Last Updated:** 2026-11-13

## Summary Matrix

| Area | Status | Notes |
|---|---|---|
| Frontend Production Build (`npm.cmd run build`) | **PASSED** | `vite build` succeeded in 2.37s (1671 modules, 0 errors) |
| Backend Compile & Tests (`.\mvnw.cmd test`) | **PASSED** | `PulseApiIntegrationTest`: 2/2 tests passed using `dev-h2` (`MODE=MySQL`) |
| Seeded 5 Products & PKR Pricing | **PASSED (H2)** | Verified via `GET /api/products` and `GET /api/products/slug/pulse-one` |
| Guest Cart + Registration Cart Merge | **PASSED (H2)** | Verified in `PulseApiIntegrationTest` |
| Transactional COD Checkout & Idempotency | **PASSED (H2)** | Verified stock decrement, `PLS-` order number, duplicate `clientOrderKey` handling |
| Order Tracking (`GET /api/orders/track`) | **PASSED (H2)** | Verified orderNumber + email lookup |
| RBAC & Admin Order Cancel Stock Restore | **PASSED (H2)** | Verified unauthenticated & customer blocked (403), admin cancel restores stock |
| MySQL 8.x Schema & Seed Audit | **READY (Not Yet Executed Live)** | Fixed `ENUM` -> `VARCHAR` for Hibernate `ddl-auto=validate` and added `product_images` / `product_specs` / `coupons` / `reviews` to `seed.sql` |
| Live MySQL 8.x Server Connection | **PENDING / BLOCKED** | MySQL not installed on local machine |
| Hallmark `sloplint.mjs` (`index.css`) | **1 FAIL / 1 REFLEX** | Stamp syntax check + `#FFFFFF` reflex (waived for required palette) |

## Executed Commands
- `$env:JAVA_HOME = "C:\Program Files\Java\jdk-26"; cd backend; .\mvnw.cmd test` -> Exit 0 (`Tests run: 2, Failures: 0, Errors: 0, Skipped: 0`, verified 2026-11-13T17:17)
- `cd frontend; npm.cmd run build` -> Exit 0 (`dist/` generated in 2.37s, verified 2026-11-13T17:17)
