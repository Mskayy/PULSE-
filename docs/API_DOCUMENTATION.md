# PULSE REST API DOCUMENTATION

Base URL: `/api` (proxied to `http://localhost:8080/api` in Vite dev)

## Authentication
- `POST /api/auth/register` — Register `CUSTOMER`, merges guest `X-Cart-Session`, sets `HttpOnly` JWT cookie + returns `{ token, user }`.
- `POST /api/auth/login` — Authenticate, merges guest cart, sets `HttpOnly` JWT cookie + returns `{ token, user }`.
- `POST /api/auth/logout` — Clears auth cookie.
- `GET /api/auth/me` — Returns current authenticated `UserSummary`.
- `POST /api/auth/forgot-password` — Generates dev-ready reset token (`password_reset_tokens`).
- `POST /api/auth/reset-password` — Resets password using token + BCrypt.

## Products & Categories
- `GET /api/products` — Paginated, filterable (`search`, `category`, `minPrice`, `maxPrice`, `inStock`, `sort=newest|price_asc|price_desc`, `page`, `size`).
- `GET /api/products/featured` — Featured active products.
- `GET /api/products/{id}` — Product detail by ID.
- `GET /api/products/slug/{slug}` — Product detail by slug.
- `GET /api/products/{id}/reviews` — Approved reviews for product.
- `POST /api/products/{id}/reviews` — Authenticated customer review submission.
- `GET /api/categories` — Active categories ordered by `displayOrder`.

## Shopping Cart
*Supports `X-Cart-Session` header for guests and JWT for authenticated users.*
- `GET /api/cart` — Fetch cart with server-calculated `subtotal`, `shippingFee`, and `total`.
- `POST /api/cart/items` — Add `{ productId, variantId?, quantity }` with stock validation.
- `PUT /api/cart/items/{id}` — Update item quantity with stock validation.
- `DELETE /api/cart/items/{id}` — Remove item.
- `DELETE /api/cart` — Clear cart.

## Checkout, Orders & Tracking
- `POST /api/orders` — Transactional checkout (`COD` default; `JAZZCASH` / `EASYPAISA` integration-ready), idempotent via `clientOrderKey`, decrements stock, clears cart.
- `GET /api/orders/my-orders` — Authenticated customer order history.
- `GET /api/orders/{id}` — Authenticated customer order detail (enforces ownership).
- `GET /api/orders/track?orderNumber=...&email=...` — Public order status lookup without exposing private address/notes.
- `POST /api/coupons/validate` — Validates coupon code against current cart subtotal.

## Customer Account
- `GET /api/account/profile` | `PUT /api/account/profile`
- `GET /api/account/addresses` | `POST /api/account/addresses` | `PUT /api/account/addresses/{id}` | `DELETE /api/account/addresses/{id}`

## Storefront, Contact & Newsletter
- `GET /api/storefront/banners`
- `GET /api/storefront/faqs`
- `GET /api/storefront/policies/{slug}`
- `GET /api/storefront/settings`
- `POST /api/contact`
- `POST /api/newsletter/subscribe`

## Admin (`ROLE_ADMIN` required)
- `GET /api/admin/dashboard`
- `GET|POST /api/admin/products`, `PUT|DELETE /api/admin/products/{id}`
- `POST /api/admin/upload` (JPEG/PNG/WEBP up to 5MB)
- `GET|POST /api/admin/categories`, `PUT|DELETE /api/admin/categories/{id}`
- `GET /api/admin/orders`, `PUT /api/admin/orders/{id}/status` (restores stock on `CANCELLED`)
- `GET /api/admin/customers`, `GET /api/admin/customers/{id}/orders`
- `GET|POST /api/admin/coupons`, `PUT|DELETE /api/admin/coupons/{id}`
- `GET /api/admin/reviews`, `PUT /api/admin/reviews/{id}/approve`, `DELETE /api/admin/reviews/{id}`
- `GET|POST /api/admin/banners`, `PUT|DELETE /api/admin/banners/{id}`
- `GET /api/admin/messages`, `PUT /api/admin/messages/{id}/status`
- `GET /api/admin/subscribers`
- `GET|POST /api/admin/faqs`, `PUT|DELETE /api/admin/faqs/{id}`
- `GET /api/admin/policies`, `PUT /api/admin/policies/{slug}`
- `PUT /api/admin/settings`

