# PULSE PROJECT HANDOFF

**Last Updated:** 2026-11-13  
**Last Completed Phase:** Runtime-Readiness Audit Complete  
**Last Completed Milestone:** Verified API Parity, CORS, Asset Paths & Startup Requirements  

## Current State
- **MySQL Availability on This Machine:** Checked `Get-Service *mysql*`, `where.exe mysql`, and port `3306` — **MySQL is not installed or running locally**. Live MySQL verification has not yet been performed.
- **Ports:** `3306`, `8080`, and `5173` are currently free.
- **API & CORS Parity:** All 52 frontend `api.*` calls in `frontend/src` match the Spring Boot REST endpoints. `vite.config.js` proxies `/api` and `/uploads` to `http://localhost:8080`, and `SecurityConfig.java` allows `http://localhost:5173` with `Authorization`, `Content-Type`, `X-Cart-Session` (exposed), and credentials.
- **Asset Verification:** All 10 image paths (hero, 5 product primary images, lifestyle, close-up, studio story, promotional banner) exist under `frontend/public/assets/`.
- **Startup Requirements:**
  - `JAVA_HOME` must be set to `C:\Program Files\Java\jdk-26` for `.\mvnw.cmd`.
  - Use `npm.cmd` (not `npm`) in PowerShell due to Windows script execution policy.
  - For MySQL mode, set `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `PULSE_ADMIN_EMAIL`, and `PULSE_ADMIN_PASSWORD` in the shell (Spring Boot does not auto-read `.env`).
  - For immediate local testing without MySQL, run with `-Dspring-boot.run.profiles=dev-h2`.

## Exact Next Action
1. Follow `docs/MYSQL_WINDOWS_SETUP.md` to install/start MySQL 8.x and load `database/schema/schema.sql` and `database/seed/seed.sql`.
2. Start backend (`.\mvnw.cmd spring-boot:run`) and frontend (`npm.cmd run dev`).
3. Verify live MySQL `ddl-auto=validate` startup and browser E2E flows, then update `TESTING_REPORT.md` and `PROJECT_STATUS.md`.

## Relevant Skills to Load on Resume
- `C:\Users\mustu\.gemini\config\skills\hallmark\SKILL.md`
- `C:\Users\mustu\.gemini\config\skills\anti-ai-slop-frontend\SKILL.md`
