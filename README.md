# PULSE — Sound. Refined.
**Pulse by Mskayy** | Premium Headphones E-Commerce Application

Full-stack e-commerce platform built with React + Vite + Tailwind CSS (JavaScript), Java + Spring Boot + Spring Security (JWT + BCrypt), and MySQL.

---

## Project Structure

```text
pulse-ecommerce/
├── frontend/          # React + Vite + JavaScript + Tailwind CSS storefront & admin UI
├── backend/           # Java Spring Boot REST API (Layered architecture)
├── database/
│   ├── schema/        # MySQL 8.x DDL schema
│   └── seed/          # Initial 5 PULSE products, categories, FAQs, policies, demo reviews
├── docs/              # Architecture, API docs, Design System, Skills & Development Log
├── PROJECT_PLAN.md    # Master roadmap & phase checklists
├── PROJECT_STATUS.md  # Current milestone, blockers & verification status
├── PROJECT_DECISIONS.md
├── PROJECT_HANDOFF.md # Session continuation guide
└── TESTING_REPORT.md  # Running QA & test execution report
```

---

## Prerequisites

- **Java 21+** (verified on JDK 26)
- **Node.js 20+** and **npm**
- **MySQL 8.0+** (or use the `dev-h2` Spring profile for local testing without MySQL)
- **Maven**: Included via Maven Wrapper (`backend\mvnw.cmd`), no global install required.

---

## Setup & Execution

### 1. Configure MySQL
Create the database and user:
```sql
CREATE DATABASE pulse_ecommerce CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'pulse_user'@'localhost' IDENTIFIED BY 'your_strong_password';
GRANT ALL PRIVILEGES ON pulse_ecommerce.* TO 'pulse_user'@'localhost';
FLUSH PRIVILEGES;
```
Initialize the schema and seed data:
```bash
mysql -u pulse_user -p pulse_ecommerce < database/schema/schema.sql
mysql -u pulse_user -p pulse_ecommerce < database/seed/seed.sql
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your credentials (`DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `PULSE_ADMIN_EMAIL`, `PULSE_ADMIN_PASSWORD`). Never commit `.env`.

### 3. Start the Backend
From `backend/`:
```powershell
# With MySQL:
.\mvnw.cmd spring-boot:run

# Or with local H2 (MySQL compatibility mode) for quick local testing:
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev-h2"
```
Backend runs at `http://localhost:8080`.

### 4. Start the Frontend
From `frontend/`:
```powershell
npm.cmd install
npm.cmd run dev
```
Frontend runs at `http://localhost:5173`.

### 5. First Admin Account
Set `PULSE_ADMIN_EMAIL` and `PULSE_ADMIN_PASSWORD` in your environment before starting the backend. If no `ADMIN` user exists yet, the backend bootstraps the initial admin account on startup using BCrypt hashing.

### 6. Accessing the Website & Admin Dashboard
- **Storefront:** `http://localhost:5173`
- **Admin Dashboard:** `http://localhost:5173/admin` (requires `ADMIN` role login at `/login`)

### 7. Running Tests
```powershell
# Backend tests
cd backend
.\mvnw.cmd test

# Frontend production build
cd frontend
npm.cmd run build
```

