# SkillSwap

SkillSwap is a production-ready peer-to-peer skill exchange platform built with HTML, CSS, vanilla JavaScript, Node.js, Express.js, MySQL, JWT, bcryptjs, Socket.IO, Chart.js, and PDFKit.

## Features

- Pending registration with admin approval
- JWT authentication and bcrypt password hashing
- Email verification token and forgot-password token support
- Learner, mentor, and admin role authorization
- Profile editing, profile photos, certificates, and skill management
- Smart match suggestions using offered and wanted skills
- Exchange request lifecycle: pending, accepted, rejected, cancelled, completed
- Session scheduling with calendar APIs
- Real-time chat, read receipts, typing events, online status, and real-time notifications
- Reviews, ratings, XP, badges, and leaderboard
- PDF certificate generation after completed exchanges
- Admin analytics dashboard with Chart.js
- MySQL schema with foreign keys, indexes, and seed data

## Project Structure

```text
skillswap/
├── frontend/
├── backend/
├── database/
├── uploads/
├── README.md
├── .env.example
└── ecosystem.config.js
```

## Database

The project uses the existing MySQL database `intern2_db`. Do not create a new database.

Import the schema:

```bash
mysql -u root -p intern2_db < database/skillswap.sql
```

All tables start with `ss_`.

Seed login:

- Admin email: `admin@skillswap.local`
- Mentor email: `aarav@example.com`
- Learner email: `diya@example.com`
- Password for seeded users: `password`

## Backend Setup

```bash
cp .env.example .env
cd backend
npm install
npm start
```

The API runs on `http://localhost:5000/api`.

## Frontend Setup

Open `frontend/index.html` in a browser or serve the folder with Nginx/Apache. The frontend expects the API at `http://localhost:5000/api` by default. To change it in the browser console:

```js
localStorage.setItem('skillswap_api', 'https://your-domain.com/api')
```

Then reload the page.

## PM2 Deployment On Ubuntu

```bash
sudo apt update
sudo apt install -y nodejs npm mysql-server nginx
npm install -g pm2
mysql -u root -p intern2_db < database/skillswap.sql
cp .env.example .env
cd backend
npm install --omit=dev
cd ..
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

Example Nginx API proxy:

```nginx
location /api/ {
  proxy_pass http://127.0.0.1:5000/api/;
  proxy_http_version 1.1;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection "upgrade";
  proxy_set_header Host $host;
}

location /socket.io/ {
  proxy_pass http://127.0.0.1:5000/socket.io/;
  proxy_http_version 1.1;
  proxy_set_header Upgrade $http_upgrade;
  proxy_set_header Connection "upgrade";
  proxy_set_header Host $host;
}
```

Serve `frontend/` as the public web root.

## REST API Overview

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/verify-email`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `GET /api/users/me`
- `PUT /api/users/me`
- `GET /api/users`
- `PATCH /api/users/:id/approve`
- `GET /api/skills`
- `POST /api/skills`
- `GET /api/skills/categories`
- `GET /api/skills/trending`
- `POST /api/skills/mine`
- `DELETE /api/skills/mine/:skillId`
- `GET /api/matches/suggestions`
- `POST /api/exchanges`
- `GET /api/exchanges`
- `PATCH /api/exchanges/:id/status`
- `POST /api/sessions`
- `GET /api/sessions/calendar`
- `PATCH /api/sessions/:id`
- `GET /api/chat/exchange/:exchangeId`
- `GET /api/chat/logs`
- `POST /api/reviews`
- `GET /api/reviews/top-mentors`
- `GET /api/reviews/leaderboard`
- `POST /api/certificates/generate`
- `GET /api/certificates`
- `GET /api/dashboard/user`
- `GET /api/dashboard/admin`

## Socket.IO Events

- Client emits `chat:join`, `chat:typing`, `chat:message`, `chat:read`
- Server emits `chat:message`, `chat:typing`, `chat:read`, `presence:online`, `presence:offline`, `notification:new`

## ER Relationship Overview

- `ss_users` owns profile, XP, role, status, and auth tokens.
- `ss_skills` stores platform skills and categories.
- `ss_user_skills` connects users to offered and wanted skills.
- `ss_exchange_requests` connects two users and their swapped skills.
- `ss_sessions` belongs to an exchange and schedules mentor/learner sessions.
- `ss_messages` belongs to an exchange and stores chat history.
- `ss_reviews` belongs to sessions and updates reputation/XP.
- `ss_certificates` stores generated certificate PDF paths.
- `ss_notifications` stores real-time and historical notifications.
- `ss_activity_logs` records admin actions.
