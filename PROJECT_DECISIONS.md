# PULSE PROJECT DECISIONS

Architectural, technical, and design decisions are recorded here to maintain consistency across sessions.

---

## 1. Environment & Tooling Decisions
- **PowerShell npm invocation**: Windows ExecutionPolicy blocks `npm.ps1`. All npm/npx commands in PowerShell must use `npm.cmd` and `npx.cmd`.
- **Maven Wrapper**: Since `mvn` is not globally installed, `backend/` will include the official Maven Wrapper (`mvnw.cmd`, `mvnw`, `.mvn/wrapper/`) so the backend builds deterministically without global Maven.
- **Java Target**: JDK 26 is installed on the host. We will configure Spring Boot 3.4.x / 3.5.x with `<java.version>21</java.version>` and `<maven.compiler.release>21</maven.compiler.release>` for broad LTS compatibility.
- **MySQL & Local Dev Profile**: Production/default Spring profile (`application.properties`) targets MySQL 8 (`com.mysql.cj.jdbc.Driver`) configured via environment variables (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`). Because MySQL is not currently installed locally, a `dev-h2` profile (`application-dev-h2.properties`) using H2 in `MODE=MySQL` is included strictly for local automated testing and verification when MySQL is unavailable.

## 2. Frontend Architecture Decisions
- **React + Vite + JavaScript (no TypeScript)**: As required by specification.
- **Tailwind CSS v3/v4 + CSS Custom Properties**: All foundational PULSE colors (`#F4F0E8`, `#E5D9C9`, `#B8A48E`, `#82705D`, `#39332D`, `#171512`, `#FFFFFF`) and typography tokens are declared at `:root` in CSS variables and mapped cleanly in Tailwind.
- **Design Direction**: Quiet Luxury editorial aesthetic guided by Hallmark (`v2.0.0`) and `anti-ai-slop-frontend` rules (no emojis in UI chrome, no `transition: all`, `:focus-visible` rings, `prefers-reduced-motion` support, semantic HTML, complete loading/empty/error/success states).
- **Currency**: All product prices stored as `DECIMAL(12,2)` in MySQL / `BigDecimal` in Java and formatted in Pakistani Rupees (`Rs. X,XXX` / `PKR`).

## 3. Backend & Security Decisions
- **Layered Architecture**: `controller` -> `service` -> `repository` -> `entity`, with `dto`, `security`, `config`, `exception` packages. Business logic and price/total calculations reside strictly in services.
- **Authentication**: JWT-based authentication with BCrypt password hashing (`BCryptPasswordEncoder`). Support `HttpOnly` cookie token transport (plus `Authorization: Bearer` header compatibility for API clients) with role-based access control (`CUSTOMER`, `ADMIN`).
- **Guest & Authenticated Cart**: Guest carts use a signed/opaque `X-Cart-Session` header or cookie persisted in `carts` (`session_id`), and merge automatically into the user's cart upon login.
- **Transactional Checkout**: `@Transactional` order placement with pessimistic/optimistic stock checks, server-side price & shipping/coupon calculation, idempotency key (`clientOrderKey`) to prevent duplicate submissions, and automatic inventory restoration on order cancellation.
- **Payment Strategy**: Cash on Delivery (COD) is the active default. JazzCash and Easypaisa are clearly marked as integration-ready options and never simulate fake external payment completion.
- **Admin Bootstrap**: Initial admin account is seeded/bootstrapped via configurable environment variables (`PULSE_ADMIN_EMAIL`, `PULSE_ADMIN_PASSWORD`) rather than hardcoded production credentials.

## 4. Product Photography Strategy
- Original product photography generated via Antigravity's `image-generator` subagent and stored locally under `frontend/src/assets/images/` and `frontend/src/assets/products/<slug>/`.
- Admin-uploaded product images stored in a configurable local upload directory (`PULSE_UPLOAD_DIR`, default `./uploads`) served safely via a dedicated backend static/resource handler with strict file type (PNG/JPG/WEBP) and size validation.

