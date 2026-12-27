# AuthVault — User Authentication System (MERN + JWT + bcryptjs + React Router)

A secure, production-style **User Authentication & Authorization** system built with **React.js, React Router, Tailwind CSS v4, Node.js, Express.js, MongoDB, Mongoose, JSON Web Tokens (JWT), and bcryptjs**.

---

## Security & Features

- **Password Hashing (`bcryptjs`)** — 12 salt rounds inside a Mongoose `pre('save')` hook; `password` uses `select: false` and is stripped from JSON responses.
- **HttpOnly JWT Cookies + Bearer Header Support**
  - Browser sessions store the signed JWT inside an **`HttpOnly`, `SameSite=Lax`** cookie (`Secure` in production) — protecting tokens from XSS `localStorage` theft.
  - API clients (Postman / curl) can also send `Authorization: Bearer <token>`.
- **Token Invalidation on Password Change** — Tracks `passwordChangedAt` so older JWTs issued before a password change are rejected (`401`).
- **Role-Based Access Control (RBAC)** — `user` and `admin` roles with `protect` and `authorize('admin')` middleware.
- **Anti-Enumeration & Rate Limiting** — Generic login errors (`"Invalid email or password."`), email uniqueness check (`409`), sliding-window rate limiter on `/login` & `/register`, and security response headers.
- **Protected & Guest-Only React Router Routes**:
  - `/login` & `/register` (redirect to `/dashboard` when signed in)
  - `/dashboard` (protected — profile summary, live JWT session details, session verification)
  - `/settings` (protected — edit profile, change password with live strength meter, delete account with password confirmation)
  - `/admin` (admin-only — user directory, role updates, remove users)

---

## Demo Accounts (after `npm.cmd run seed`)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `AdminPass123` |
| **User** | `demo@example.com` | `DemoPass123` |

> **Note:** Make sure there are no extra spaces before or after the password when copying. To re-seed these accounts anytime, run `npm.cmd run seed` from the project root.

---

## REST API Reference

Base URL: `http://localhost:5003/api`

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Server & MongoDB status |
| `POST` | `/auth/register` | Public | Create account (forces `role: 'user'`) |
| `POST` | `/auth/login` | Public | Verify credentials & issue JWT cookie |
| `POST` | `/auth/logout` | Public | Clear HttpOnly auth cookie |
| `GET` | `/auth/me` | Protected | Current user + decoded session metadata |
| `PUT` | `/auth/me` | Protected | Update `name` and `bio` |
| `PUT` | `/auth/change-password` | Protected | Change password & rotate JWT |
| `DELETE` | `/auth/me` | Protected | Delete account (requires password) |
| `GET` | `/auth/users` | Admin | List all users (no password hashes) |
| `PATCH` | `/auth/users/:id/role` | Admin | Update user role (`user` / `admin`) |
| `DELETE` | `/auth/users/:id` | Admin | Delete another user |

---

## Run Locally (One Command)

```powershell
git clone https://github.com/your-username/user-auth-system.git
cd user-auth-system
npm run install:all
npm.cmd run dev
```

*(Use `npm run dev` in Command Prompt or once PowerShell execution policy allows scripts.)*

- Frontend UI: **`http://localhost:5177`** *(no conflict with `:5173`, `:5174`, `:5175`, or `:5176`)*
- Backend API: **`http://localhost:5003/api`**
- Database: `mongodb://127.0.0.1:27017/user_auth_system`

### Other Commands
- Seed demo accounts: `npm.cmd run seed`
- Production build: `npm.cmd run build`
