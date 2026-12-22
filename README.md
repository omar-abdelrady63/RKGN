<p align="left">
  <img src="./client/public/logo-lockup.svg" alt="RKGN Logo" height="48" />
</p>

# RKGN — Backend Architecture Generator

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D22.0.0-brightgreen)](https://nodejs.org)
[![React Version](https://img.shields.io/badge/react-19.2.0-blue)](https://reactjs.org)

> **Scaffold runnable backend repositories in minutes.**

RKGN is an AI-assisted backend code generation platform that scaffolds complete project repositories with customizable tech stacks, database wiring, CRUD data models, an in-browser Monaco IDE, version snapshots, shareable previews, and GitHub export/sync.

---

## Key Features

- **Multi-Language & Framework Support** — Express (JavaScript), NestJS (TypeScript), Django & Django REST Framework (Python), Spring Boot (Java), Laravel (PHP), and ASP.NET Core (C#).
- **Database Agnostic** — Automatic drivers, connection config, and models for MongoDB, PostgreSQL, and MySQL.
- **Template Catalog & Guided Wizard** — Start from curated domain blueprints or configure stack, database, and CRUD models step-by-step.
- **In-Browser Monaco IDE** — Inspect every generated file, edit locally with live syntax validation, and apply single-file or whole-project Google Gemini AI edits.
- **Version History & Shareable Previews** — Snapshot and restore project blueprints, and mint expiring read-only share links.
- **GitHub Export, Sync & ZIP Download** — Create new GitHub repositories or push follow-up commits to linked/existing repos (AES-256-GCM encrypted PATs with an in-app setup guide), or download as a clean ZIP archive.
- **Emission Rail Design System** — Unified dark (Charcoal) and light (Mineral Ash) themes across every route.
- **Authentication** — Email/password with 6-digit verification and reset codes plus Google and GitHub OAuth over `httpOnly` cookie sessions.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                       Client (React SPA)                    │
│   Vite • React Router • MUI • Monaco Editor • Axios         │
└────────────────────────┬────────────────────────────────────┘
                         │ REST API (Vite proxy / Nginx /api)
┌────────────────────────┴────────────────────────────────────┐
│                    Server (Express / Node.js)               │
│   Passport Auth • EJS CodeGenerator • Gemini AI • JSZip     │
└────────────────────────┬────────────────────────────────────┘
                         │
        ┌────────────────┼────────────────┬────────────────┐
        │                │                │                │
   ┌────▼────┐    ┌──────▼──────┐   ┌─────▼────┐    ┌──────▼─────┐
   │ MongoDB │    │    Redis    │   │  Gemini  │    │  ImageKit  │
   │         │    │ (optional)  │   │    AI    │    │    CDN     │
   └─────────┘    └─────────────┘   └──────────┘    └────────────┘
```

---

## Quick Start

### Prerequisites

- **Node.js** >= 22.0.0 and **npm**
- **MongoDB** (local instance or MongoDB Atlas)
- Optional integrations: **Redis** (shared rate limits), **Google Gemini API Key** (AI editing), **ImageKit** (avatar uploads), **SMTP** (email verification/reset), **Google/GitHub OAuth**

### Local Development

1. **Clone the repository**

   ```bash
   git clone https://github.com/omar-abdelrady63/RKGN.git
   cd RKGN
   ```

2. **Install dependencies**

   ```bash
   cd server
   npm install

   cd ../client
   npm install
   ```

3. **Configure environment variables**

   Copy `server/.env.example` to `server/.env` and fill in your values (for local non-Docker runs the server defaults to port `3000`, matching Vite's proxy target):

   ```bash
   cp server/.env.example server/.env
   ```

   No `client/.env` is required for local development.

4. **Run the application**

   ```bash
   # Terminal 1 — Backend API (http://localhost:3000)
   cd server
   npm run dev

   # Terminal 2 — Frontend Vite dev server (http://localhost:5173)
   cd client
   npm run dev
   ```

   Open `http://localhost:5173` in your browser.

---

## Supported Tech Stacks

| Language   | Framework    | Database Engines            |
|------------|--------------|-----------------------------|
| JavaScript | Express      | MongoDB, PostgreSQL, MySQL  |
| TypeScript | NestJS       | MongoDB, PostgreSQL, MySQL  |
| Python     | Django (+DRF)| MongoDB, PostgreSQL, MySQL  |
| Java       | Spring Boot  | MongoDB, PostgreSQL, MySQL  |
| PHP        | Laravel      | MongoDB, PostgreSQL, MySQL  |
| C#         | ASP.NET Core | MongoDB, PostgreSQL, MySQL  |

---

## Project Structure

```
RKGN/
├── .github/workflows/ci.yml    # CI pipeline (server tests, client lint/build, compose check)
├── client/                     # React + Vite frontend
│   ├── public/
│   │   └── *.svg, favicon.ico, apple-touch-icon.png  # Brand mark & favicon assets
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/         # BrandMark, BrandIcons, ConfirmDialog, CustomButton, GitHubTokenGuide
│   │   │   ├── ide/            # RepoFileTree, version history, share, GitHub export & AI review dialogs
│   │   │   ├── landing/        # Interactive LandingWorkbench preview
│   │   │   ├── layout/         # MainLayout shell & AuthShell
│   │   │   └── wizard/         # Project wizard steps
│   │   ├── context/            # AuthContext & ColorModeContext
│   │   ├── data/               # Stack & database catalog metadata
│   │   ├── hooks/              # Custom hooks
│   │   ├── pages/              # Route views (Landing, Dashboard, IDE, Templates, Auth, Settings)
│   │   ├── services/           # Axios API client
│   │   ├── theme/              # Design tokens & MUI theme
│   │   └── utils/              # File tree & analytics helpers
│   ├── .dockerignore
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.js
├── server/                     # Express backend
│   ├── config/                 # MongoDB, Passport, Redis, and Sentry setup
│   ├── data/                   # Starter template blueprints
│   ├── middleware/             # Auth, rate limiting, and Zod validation
│   ├── models/                 # User, Project, and ProjectShare schemas
│   ├── routes/                 # auth, projects, templates, shares, github, generate, ai, user
│   ├── services/               # CodeGenerator, ZipService, GitHubService, emailService
│   ├── templates/              # EJS templates (javascript, typescript, python, java, php, csharp)
│   ├── tests/                  # Jest + Supertest integration suite
│   ├── utils/                  # Encryption, tokens, project config, AI & logger helpers
│   ├── validation/             # Zod request schemas
│   ├── .dockerignore
│   ├── .env.example
│   ├── app.js
│   ├── Dockerfile
│   └── package.json
├── .env.example                # Root environment template for Docker Compose
├── .gitignore
├── docker-compose.yml          # Dev and production Compose services
├── vercel.json                 # Vercel monorepo deployment config
└── README.md
```

---

## API Reference

Browser sessions use an `httpOnly`, `SameSite=Lax` cookie; the `x-auth-token` header remains supported for API clients and scripts.

### Authentication
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login with credentials
- `POST /api/auth/verify` — Verify email with a 6-digit code
- `POST /api/auth/resend-verification` — Request a new verification code
- `POST /api/auth/forgot-password` — Request a password reset link
- `PUT /api/auth/reset-password/:resetToken` — Set a new password
- `POST /api/auth/exchange` — Exchange a short-lived OAuth token for a session
- `POST /api/auth/logout` — Clear the session cookie
- `GET /api/auth/google` — Google OAuth login
- `GET /api/auth/github` — GitHub OAuth login
- `GET /api/auth/user` — Get current user

### Projects & Version History
- `GET /api/projects?page=1&limit=20` — List user projects (max `limit` 100)
- `POST /api/projects` — Create new project (records initial snapshot)
- `GET /api/projects/:id` — Get specific project
- `PUT /api/projects/:id` — Update project (snapshots previous version)
- `DELETE /api/projects/:id` — Delete project and its share links
- `GET /api/projects/:id/versions` — List blueprint snapshots
- `POST /api/projects/:id/versions` — Save a named blueprint snapshot
- `POST /api/projects/:id/versions/:versionId/restore` — Restore a snapshot

### Shareable Previews & Templates
- `GET /api/projects/:id/shares` — List active share links
- `POST /api/projects/:id/shares` — Mint an expiring share link (1–720 hours)
- `DELETE /api/shares/:shareId` — Revoke an active share link
- `GET /api/share/:token` — Public read-only project & generated files preview
- `GET /api/templates?q=&framework=&database=` — Browse and filter starter blueprints
- `GET /api/templates/:id` — Inspect a single starter template

### GitHub Export, Code Generation & AI
- `GET /api/github/status` — Check GitHub token connection status
- `POST /api/github/token` — Validate and encrypt a GitHub PAT (`repo` scope)
- `DELETE /api/github/token` — Disconnect stored GitHub token
- `POST /api/github/export` — Create a repository, link it to the project, and push generated/edited files
- `POST /api/github/sync` — Commit and push updated files to the linked or specified GitHub repository and branch
- `GET /api/generate/:id/download` — Download project ZIP
- `GET /api/generate/:id/preview` — Preview generated files
- `GET /api/ai/usage` — Check daily per-user AI quota
- `POST /api/ai/edit` — AI-assisted edit of a single generated file
- `POST /api/ai/project` — Whole-project AI iteration returning a multi-file change plan

### Health
- `GET /api/health` — Liveness/readiness probe, including MongoDB state

---

## Testing

```bash
# Backend integration tests (requires a running MongoDB)
cd server
npm test

# Frontend lint and production build
cd client
npm run lint
npm run build
```

The server test suite uses `TEST_MONGODB_URI` (default `mongodb://127.0.0.1:27017/rkgn_test`) and clears it after runs. CI runs these checks plus `docker compose` validation on every push to `main`/`master` and pull request.

---

## Deployment

### Docker Compose

The Compose stack wires MongoDB, Redis, the API (`server:5000`), and the client.

```bash
cp .env.example .env

# Development stack (client on :5173, API on :5000)
docker compose up -d

# Production profile (Nginx on :80, API on :5000)
docker compose --profile production up -d --build
```

### Vercel

[vercel.json](vercel.json) builds both services from the repository root (`server/app.js` under `/api/*`, `client/` static build for all other routes).

1. Import the repository root into Vercel.
2. Add the variables from [server/.env.example](server/.env.example) in Project Settings (`MONGODB_URI` pointing to Atlas, `NODE_ENV=production`).
3. Set `CLIENT_URL` and OAuth callback URLs to your deployed HTTPS origin.
4. Set `REDIS_URL` for multi-instance rate limiting and `SENTRY_DSN` for error tracking if needed.
5. Enable Web Analytics in the Vercel dashboard (`@vercel/analytics` is wired in `client/src/App.jsx`).

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/my-feature`)
3. Commit your changes
4. Push to the branch and open a Pull Request

---

## License

MIT

---

**Author:** Omar Abdelrady — [GitHub](https://github.com/omar-abdelrady63) · `abdelradyomar7@gmail.com`
