# PULSE BY MSKAYY — SYSTEM ARCHITECTURE

## Overview
PULSE is a full-stack e-commerce platform for an independent quiet-luxury headphone brand (`Pulse by Mskayy`), built with a strict separation between the React storefront/admin SPA and the Java Spring Boot REST API.

## Layers

### 1. Frontend (`frontend/`)
- **Framework:** React 18 + Vite 6 + JavaScript + Tailwind CSS 3.4
- **State & Context:**
  - `AuthContext`: Manages JWT session (`HttpOnly` cookie + `Bearer` token), login/register/logout, and role (`CUSTOMER` / `ADMIN`).
  - `CartContext`: Manages guest cart (`X-Cart-Session` header persisted in `localStorage`) and authenticated user cart, automatically merging guest items upon login/registration.
  - `ToastContext`: Accessible `aria-live="polite"` notifications.
- **Routing:** React Router v7 with `ProtectedRoute` (`/account`) and `AdminRoute` (`/admin`).

### 2. Backend (`backend/`)
- **Framework:** Spring Boot 3.4.3 (Java 21 target, verified on JDK 26)
- **Layered Structure:**
  - `controller`: REST endpoints (`/api/auth`, `/api/products`, `/api/categories`, `/api/cart`, `/api/orders`, `/api/account`, `/api/storefront`, `/api/contact`, `/api/newsletter`, `/api/admin`).
  - `service`: Business logic, server-side PKR price/shipping/coupon calculations, `@Transactional` checkout, inventory decrement & cancellation restoration.
  - `repository`: Spring Data JPA + `JpaSpecificationExecutor` for dynamic shop filtering.
  - `entity`: 22 JPA entities mapped to MySQL tables.
  - `security`: `JwtService`, `JwtAuthenticationFilter`, `PulseUserDetailsService`, `SecurityConfig` (BCrypt, RBAC, CORS).
  - `exception`: `ApiException` + `GlobalExceptionHandler` (no stack traces leaked to clients).

### 3. Database (`database/`)
- **Primary Target:** MySQL 8.x (`database/schema/schema.sql`, `database/seed/seed.sql`) using `DECIMAL(12,2)` for all monetary columns.
- **Local Test Profile:** `dev-h2` profile (`H2` in `MODE=MySQL`) for automated integration testing when a local MySQL daemon is not installed.

