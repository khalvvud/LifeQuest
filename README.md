# LifeQuest

**Your Life. Your Quest. Your Legend.**

LifeQuest turns real tasks into RPG encounters. The web client uses React, TypeScript, Vite, Tailwind, Axios, Zustand, React Router, Framer Motion, Lucide, Recharts and React Hot Toast. Laravel 12 handles authentication, permissions and progression through Sanctum, Eloquent and MySQL. All artwork, fonts and icons ship locally.

![Competition demo](frontend/public/preview.png)

## Start the installed workspace

From PowerShell, start MySQL in XAMPP if it is stopped. Use one terminal for each process. Skip any process already running.

```powershell
Set-Location E:\compitition\LifeQuest\backend
php artisan serve --host=127.0.0.1 --port=8000
```

```powershell
Set-Location E:\compitition\LifeQuest\frontend
npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

Open [LifeQuest](http://127.0.0.1:5173/). Use this host consistently for the session cookies. The API alone returns a service identifier at its root.

## Fresh installation

Use PHP 8.2+ with PDO MySQL, SQLite, mbstring, OpenSSL, XML and curl, Composer 2, Node 22.12+ or 24, npm and MySQL 8. The development machine runs PHP 8.2.12, Node 24 and XAMPP MariaDB 10.4.32 through the mysql driver. Install the locked dependencies. Run these commands from the new LifeQuest folder in PowerShell. The database creation example assumes XAMPP with the local default root login.

```powershell
C:\xampp\mysql\bin\mysql.exe -h 127.0.0.1 -u root -e "CREATE DATABASE lifequest CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
Set-Location backend
composer install
Copy-Item .env.example .env
php artisan key:generate
```

For a separate MySQL installation, run the same CREATE DATABASE statement using your database administrator. Set DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD and DB_DATABASE in backend/.env to match the new database. Use a dedicated account in hosted environments. Keep APP_KEY private and stable.

```powershell
php artisan migrate --seed
Set-Location ..\frontend
npm.cmd ci
```

Use the two start commands above with your own project path. The Vite dev and preview servers proxy /api and /sanctum to port 8000. Copy frontend/.env.example to frontend/.env to change VITE_API_PROXY. No external APIs or AI services are required.

## Jury walkthrough

Choose **Try the demo** or sign in with **demo@lifequest.test** and **DemoQuest2026!**. Seeding and sign-in require APP_ENV=local or LIFEQUEST_DEMO=true. Never enable the shared account on a public production instance.

1. ShadowKnight starts at level 12 with 650/700 XP, 450 Gold, eight available skill points, three unlocked skills and a seven-day streak.
2. Complete **Review algorithms**. The player gains 100 XP, 50 Gold and a level. Exam Dragon falls from 150 HP to 50.
3. Enter Boss Battles and complete **Solve 5 practice problems**. The final blow awards 50 XP and 25 Gold plus a victory bonus of 200 XP and 100 Gold. Inspect Boss Slayer under Achievements.
4. Open Skill Tree and select **Deep Recall**. Spend a point, then check Statistics.
5. Buy Star Crown in Shop, equip it from Inventory and return to the dashboard.

The demo uses real dates and persists changes. To re-stage it before the jury arrives, run the following from backend and confirm. This replaces only the shared demo user. Sign in again afterward.

```powershell
php artisan lifequest:demo-reset
```

## Verification and PWA

The Laravel suite uses isolated in-memory SQLite. The browser suite uses the running local app, reads the demo, and creates a separate randomly named test player per journey. Playwright uses installed Microsoft Edge. Run against a development database.

```powershell
Set-Location backend
php artisan test
Set-Location ..\frontend
npm.cmd test
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

Keep both development servers running. From a second frontend terminal run the following.

```powershell
$env:PWA_TEST='1'
npx.cmd playwright test --reporter=line
```

Open [production preview](http://127.0.0.1:4173/) for installation through the browser. The service worker is enabled on production builds. A first online visit installs a navigation fallback. Offline actions, cached player records and synchronization are unsupported. For hosting, serve frontend/dist over HTTPS with SPA fallback to index.html and route /api and /sanctum to backend/public on the same origin. Set APP_ENV=production, APP_DEBUG=false, SESSION_SECURE_COOKIE=true, LIFEQUEST_DEMO=false and APP_URL to the HTTPS origin. Use a separate clean database and run migrations and seeders there. Keep backend/.env and vendor outside the public web root.

## Game rules and scope

- Dates use the Laravel application timezone, UTC by default. Daily quests refresh at midnight and weekly quests on Monday. Deadlines and priorities help planning. They do not prevent late completion. Once a quest has completion history its schedule stays fixed.
- Easy, Medium, Hard and Legendary yield 25/10, 50/25, 100/50 and 250/100 XP/Gold respectively. A quest targets at most one boss. Damage equals base XP capped by current HP. Boss variants use the same original dragon illustration in three palettes.
- Level L takes 100 + 50 × L XP. Each level grants one point. Skills track mastery and require 1, 3 or 8 relevant completions plus the previous node. Character classes and unlocks are cosmetic progression. They do not multiply rewards.
- Players self-report real-world tasks. The server enforces reward amounts, ownership and per-cycle claims. Player middleware locks the profile in a transaction before writes. A database unique key on quest_id and period provides a second duplicate barrier. Soft deletion preserves history.
- The French preference changes navigation and localized chart and transaction dates. Other interface copy is English. Notifications are in-app only. Personal rewards can be redeemed once per purchase.
- This MVP loads the player's dashboard as a snapshot. Paginate long battle and transaction histories before deploying to a large audience.

## REST API

Routes live in backend/routes/web.php and game.php under /api. Send Accept and Content-Type application/json. Start with GET /api/session to initialize cookies. Use the XSRF-TOKEN cookie as the URL-decoded X-XSRF-TOKEN header on writes. Axios handles this on the same origin. Sanctum checks the web session. Successful JSON is wrapped in data. Empty successes use 204. Validation returns 422, missing authentication 401, ownership failures 403 or 404, conflicts 409, expired CSRF 419 and throttling 429.

| Method and path under /api | Purpose or request fields |
| --- | --- |
| GET /session | Public user or null, categories and demo availability |
| POST /register, /login | email, password of 8–128 characters |
| POST /logout | End session |
| GET, PUT /profile | username, class, avatar 0–3, goals as category names. Optional theme, language and alerts |
| GET /dashboard | Profile, next level target, quests, bosses, history, statistics, skills, awards, items, transactions and notifications |
| GET /quests, /bosses, /skills, /achievements, /statistics, /shop, /inventory, /transactions, /notifications | Individual dashboard collections |
| POST /quests, PUT /quests/{id} | name, category_id, difficulty, frequency Daily/Weekly/Once, priority Normal/High, optional deadline YYYY-MM-DD and boss_id |
| DELETE /quests/{id} | Archive quest |
| POST /quests/{id}/complete | Claim current period, return xp, gold, level, damage, boss and victory |
| POST /bosses | name, description, difficulty, max_hp 25–100000, deadline and art Ember/Frost/Void |
| POST /skills/{id}/unlock | Spend one point |
| POST /shop | Create a personal reward with name and integer price |
| POST /shop/{id}/buy | Purchase with gold |
| POST /inventory/{id}/toggle | Equip, unequip or redeem the inventory entry |
| POST /reset | Requires confirmation equal to RESET. Clears the signed-in player's progress |
