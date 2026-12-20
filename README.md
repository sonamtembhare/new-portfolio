# Sonam Tembhare — Portfolio

A full-stack personal portfolio and content management platform for **Sonam Tembhare**, Full Stack Developer. The project is a TypeScript monorepo containing a public portfolio website, an admin dashboard, a REST API, and an Expo mobile admin app.

## Live Links

| Service | URL |
| --- | --- |
| Portfolio Website | https://new-portfolio-23vs.vercel.app |
| Backend API | https://new-portfolio-api-one.vercel.app |
| GitHub | https://github.com/sonamtembhare |

## Overview

This project showcases projects, skills, experience, and education, while giving the site owner an authenticated admin dashboard to manage content and respond to contact messages.

The contact form stores messages in PostgreSQL and supports replying to visitors directly from the admin dashboard over SMTP. The Expo mobile app opens with a public read-only portfolio view and provides an admin login for on-the-go management of projects, skills, experience, and education.

## Features

- **Public portfolio** — Home, About, Skills, Experience, Projects, and Contact pages
- **Admin dashboard** — Manage projects, skills, experience, education, and contact messages
- **Contact workflow** — Stores `name`, `email`, `subject`, and `message`; admin can reply via SMTP and track reply status
- **Authentication** — JWT access/refresh tokens with admin-protected management routes
- **Media uploads** — Cloudinary integration for project images in the mobile app
- **Mobile portfolio + admin app** — Expo React Native app with a public portfolio view and admin-protected CRUD screens for Projects, Skills, Experience, and Education
- **Responsive UI** — Light, modern portfolio layout optimized for desktop and mobile

## Tech Stack

| Layer | Technology |
| --- | --- |
| Web | Next.js 16, React 19, TypeScript, Lucide React, CSS Modules |
| API | Node.js, Express 5, TypeScript, Zod, Drizzle ORM |
| Database | PostgreSQL (Neon serverless) |
| Auth | JWT, bcryptjs |
| Email | Nodemailer (SMTP) |
| Mobile | Expo SDK 58, React Native, React Navigation, Expo SecureStore |
| Tooling | Turborepo, npm workspaces, ESLint, Prettier |

## Project Structure

```text
.
├── apps
│   ├── api                  # Express + Drizzle REST API
│   │   ├── drizzle          # Drizzle migration files
│   │   └── src
│   │       ├── config       # Environment and database config
│   │       ├── controllers  # Request handlers
│   │       ├── db           # Database schema
│   │       ├── middleware   # Auth, validation, error handling
│   │       ├── models       # Data access layer
│   │       ├── routes       # API routes
│   │       ├── services     # Business logic (including SMTP replies)
│   │       └── validators   # Zod schemas
│   ├── mobile               # Expo React Native portfolio + admin app
│   │   ├── screens          # Portfolio, Login, Dashboard, Projects, Skills, Experience, Education
│   │   └── assets
│   └── web                  # Next.js portfolio + admin dashboard
│       └── src
│           ├── app          # App Router pages
│           ├── config       # Frontend environment config
│           └── types        # Shared frontend types
├── packages
│   ├── eslint-config        # Shared ESLint configuration
│   ├── types                # Shared TypeScript types
│   ├── typescript-config    # Shared tsconfig presets
│   └── ui                   # Shared UI package
├── package.json
└── turbo.json
```

## API Overview

Base URL: `https://new-portfolio-api-one.vercel.app`

| Endpoint | Description |
| --- | --- |
| `GET /api/portfolio` | Portfolio profile and public portfolio data |
| `GET /api/portfolio/projects` | Projects list |
| `GET /api/portfolio/skills` | Skills list |
| `GET /api/portfolio/education` | Education list |
| `GET /api/projects` | List projects |
| `POST / PUT / DELETE /api/projects` | Manage projects (admin token required) |
| `GET /api/skills` | List skills |
| `POST / PUT / DELETE /api/skills` | Manage skills (admin token required) |
| `GET /api/experience` | List experience |
| `POST / PUT / DELETE /api/experience` | Manage experience (admin token required) |
| `GET /api/education` | List education |
| `POST / PUT / DELETE /api/education` | Manage education (admin token required) |
| `GET /api/contact` | Contact details |
| `POST /api/contact` | Submit a contact message |
| `GET /api/contact/messages` | List contact messages (admin token required) |
| `DELETE /api/contact/messages/:id` | Delete a message (admin token required) |
| `POST /api/contact/messages/:id/reply` | Send an email reply (admin token required) |
| `POST /api/auth/register` | Register the configured admin account |
| `POST /api/auth/login` | Log in and receive access/refresh tokens |
| `POST /api/auth/refresh` | Refresh an access token |

## Getting Started

### Prerequisites

- Node.js `>= 24`
- npm `11+`
- A PostgreSQL database (Neon recommended)
- SMTP credentials (optional, required for contact reply emails)
- Cloudinary account (optional, required for mobile project image uploads)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

#### API — `apps/api/.env`

Copy `apps/api/.env.example` to `apps/api/.env` and fill in the values.

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | No | `development` or `production` (default: `development`) |
| `PORT` | No | API port (default: `5000`) |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `JWT_ACCESS_TOKEN_SECRET` | Yes | Secret for signing access tokens |
| `JWT_ACCESS_TOKEN_EXPIRY` | No | Access token lifetime (default: `15m`) |
| `JWT_REFRESH_TOKEN_SECRET` | Yes | Secret for signing refresh tokens |
| `JWT_REFRESH_TOKEN_EXPIRY` | No | Refresh token lifetime (default: `7d`) |
| `ADMIN_EMAIL` | Yes | Admin email allowed to register/login |
| `CLIENT_URL` | No | Local frontend origin for CORS (default: `http://localhost:3000`) |
| `PRODUCTION_CLIENT_URL` | No | Deployed frontend origin for CORS |
| `CLOUDINARY_CLOUD_NAME` | No | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | No | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | No | Cloudinary API secret |
| `SMTP_HOST` | No | SMTP host for contact replies |
| `SMTP_PORT` | No | SMTP port (default: `587`) |
| `SMTP_USER` | No | SMTP username |
| `SMTP_PASS` | No | SMTP password / app password |
| `SMTP_FROM` | No | From address for reply emails |

#### Web — `apps/web/.env.local`

```env
NEXT_PUBLIC_NODE_ENV=development
NEXT_PUBLIC_BACKEND_LOCAL_URL=http://localhost:5000
NEXT_PUBLIC_BACKEND_LIVE_URL=https://new-portfolio-api-one.vercel.app
```

For production, set `NEXT_PUBLIC_NODE_ENV=production`.

#### Mobile — `apps/mobile/.env`

Optional, needed for Cloudinary image uploads from the mobile app:

```env
EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME=
EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET=
```

### 3. Run Locally

Start the web app and API together:

```bash
npm run dev
```

Run a single app:

```bash
npm run dev --workspace web
npm run dev --workspace api-backend
```

Start the mobile app:

```bash
npm run start --workspace mobile
```

The mobile app opens on the public portfolio screen. Use the **Admin** button in the top-right corner to open the admin login and manage content.

Local URLs:

- Web: http://localhost:3000
- API: http://localhost:5000

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start web and API development servers with Turborepo |
| `npm run build` | Build web and type-check API |
| `npm run lint` | Run ESLint across workspaces |
| `npm run check-types` | Run TypeScript checks |
| `npm run format` | Format files with Prettier |
| `npm run db:generate --workspace api-backend` | Generate Drizzle migrations |
| `npm run db:migrate --workspace api-backend` | Apply Drizzle migrations |
| `npm run db:seed --workspace api-backend` | Seed initial data |
| `npm run start --workspace mobile` | Start Expo dev server |

## Deployment

- **Web** — Deployed on Vercel from `apps/web`
- **API** — Deployed on Vercel from `apps/api` (see `apps/api/vercel.json`)
- **Database** — Neon PostgreSQL
- **Mobile** — Expo / EAS

Make sure production environment variables are configured in the Vercel project settings for both `apps/web` and `apps/api`, and that `PRODUCTION_CLIENT_URL` matches the deployed frontend URL.

## Author

**Sonam Tembhare** — Full Stack Developer

- Email: sonamtembhare01@gmail.com
- GitHub: https://github.com/sonamtembhare
- LinkedIn: https://www.linkedin.com/in/sonam-tembhare-69b28b422/
