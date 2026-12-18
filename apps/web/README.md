# Portfolio Web App

Next.js 16 frontend for Sonam Tembhare's portfolio and admin dashboard.

## Live URL

https://new-portfolio-23vs.vercel.app

## Development

Run from the repository root:

```bash
npm install
npm run dev --workspace web
```

The app runs at http://localhost:3000.

## Environment Variables

Create `apps/web/.env.local`:

```env
NEXT_PUBLIC_NODE_ENV=development
NEXT_PUBLIC_BACKEND_LOCAL_URL=http://localhost:5000
NEXT_PUBLIC_BACKEND_LIVE_URL=https://new-portfolio-api-one.vercel.app
```

Use `NEXT_PUBLIC_NODE_ENV=production` for production builds.

## Scripts

- `npm run dev --workspace web` — start development server
- `npm run build --workspace web` — production build
- `npm run lint --workspace web` — ESLint
- `npm run check-types --workspace web` — TypeScript checks

See the root [README](../../README.md) for full project documentation.
