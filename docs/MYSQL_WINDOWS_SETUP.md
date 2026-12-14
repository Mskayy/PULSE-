# PULSE — Windows PowerShell MySQL 8.x Setup Guide

This guide explains how to install MySQL 8.x on Windows, initialize the `pulse_ecommerce` database, and connect the Spring Boot backend without disturbing the `dev-h2` test profile.

---

## 1. Install MySQL 8.x on Windows

Option A — **Using `winget` (PowerShell as Administrator):**
```powershell
winget install Oracle.MySQL
```
*(Or download the official MySQL Installer for Windows from https://dev.mysql.com/downloads/installer/ and install MySQL Server 8.0+.)*

Verify MySQL is installed and running:
```powershell
Get-Service *mysql*
mysql --version
```
*(If `mysql` is not on your `PATH`, add `C:\Program Files\MySQL\MySQL Server 8.0\bin` or `8.4\bin` to your System `PATH`.)*

---

## 2. Create Database & User

Open MySQL in PowerShell as `root`:
```powershell
mysql -u root -p
```
Run the following SQL:
```sql
CREATE DATABASE IF NOT EXISTS pulse_ecommerce
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'pulse_user'@'localhost' IDENTIFIED BY 'ChooseAStrongPassword123!';
GRANT ALL PRIVILEGES ON pulse_ecommerce.* TO 'pulse_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

---

## 3. Load Schema and Seed Data

From the project root (`g:\webpage testing\PULSE`):
```powershell
Get-Content .\database\schema\schema.sql | mysql -u pulse_user -p pulse_ecommerce
Get-Content .\database\seed\seed.sql | mysql -u pulse_user -p pulse_ecommerce
```
Verify the 5 products and tables were created:
```powershell
mysql -u pulse_user -p -e "USE pulse_ecommerce; SELECT id, name, slug, price, stock_quantity FROM products;"
```

---

## 4. Configure Environment Variables & Start Backend (MySQL Mode)

In PowerShell, set the environment variables for the session and run the backend (`application.properties` uses MySQL and `ddl-auto=validate` by default):

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-26"
$env:DB_URL = "jdbc:mysql://localhost:3306/pulse_ecommerce?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Karachi"
$env:DB_USERNAME = "pulse_user"
$env:DB_PASSWORD = "ChooseAStrongPassword123!"
$env:JWT_SECRET = "replace_with_a_64_character_random_secret_key_for_pulse_jwt_auth"
$env:PULSE_ADMIN_EMAIL = "admin@pulseaudio.pk"
$env:PULSE_ADMIN_PASSWORD = "ChangeMeAdmin@2026"

cd "g:\webpage testing\PULSE\backend"
.\mvnw.cmd spring-boot:run
```
> **Note:** On first startup against MySQL, `DataSeeder` checks if an `ADMIN` user exists; if none exists, it creates the initial admin using `PULSE_ADMIN_EMAIL` and `PULSE_ADMIN_PASSWORD`.

---

## 5. Start the Frontend

In a second PowerShell terminal:
```powershell
cd "g:\webpage testing\PULSE\frontend"
npm.cmd run dev
```
Open `http://localhost:5173` in your browser.

---

## 6. Preserved H2 Test Profile (`dev-h2`)

The existing H2 (`MODE=MySQL`) configuration in `backend/src/main/resources/application-dev-h2.properties` remains untouched. You can continue running automated backend integration tests at any time with:
```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-26"
cd "g:\webpage testing\PULSE\backend"
.\mvnw.cmd test
```

