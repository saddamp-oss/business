<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# AGENTS.md — ECommerce Business Platform

This file is a concise reference for AI coding agents working on this project. The codebase is a young Next.js application with an attached ecommerce schema; many features are still at demo/MVP stage.

---

## Project overview

- **Name:** `ecommerce-business`
- **Version:** `0.1.0`
- **Type:** Full-stack web application using Next.js App Router, React, TypeScript, Tailwind CSS v4, Prisma, and Auth.js (NextAuth v5 beta).
- **Purpose:** Ecommerce business platform with user authentication, product/catalog modeling, and order management.
- **Current state:** The project is bootstrapped from `create-next-app`. The UI still shows the default Next.js landing page on `/`. A separate standalone login demo (`login.html`, `login.css`, `login.js`) exists in the project root and is **not** wired into the Next.js runtime yet. Auth inside the Next.js app is implemented via an in-memory credentials provider for demo purposes only.

---

## Technology stack

| Layer | Technology | Notes |
|-------|------------|-------|
| Runtime | Node.js `v24.16.0` | Use `npm` `v11.13.0` for package management. |
| Framework | Next.js `16.2.6` | App Router (`src/app/`). See warning at the top of this file. |
| UI library | React `19.2.4` | Client components use the `"use client"` directive. |
| Language | TypeScript `5.x` | Strict mode enabled. Path alias `@/*` maps to `./src/*`. |
| Styling | Tailwind CSS `4.x` | Imported via `@import "tailwindcss"` in `src/app/globals.css`. PostCSS plugin is `@tailwindcss/postcss`. |
| Fonts | `next/font/google` | Geist Sans and Geist Mono loaded in `src/app/layout.tsx`. |
| Auth | Auth.js / `next-auth` `5.0.0-beta.31` | Credentials provider in `src/app/api/auth/[...nextauth]/route.ts`. Session strategy is JWT. |
| Database | PostgreSQL | Accessed through Prisma ORM `6.19.3`. |
| ORM | Prisma `6.19.3` | Schema in `prisma/schema.prisma`. Generated client is written to `src/generated/prisma` and is gitignored. |
| Password hashing | `bcryptjs` | Used by both the seed script and the demo auth route. |
| Linting | ESLint `9.x` with `eslint-config-next` | Config in `eslint.config.mjs`. |

---

## Project structure

```
d:\ecommerce-business
├── .env                          # Secrets (DATABASE_URL, NEXTAUTH_SECRET, ADMIN_*, etc.)
├── .gitignore                    # Standard Next.js + Prisma generated client ignore list
├── AGENTS.md                     # This file
├── CLAUDE.md                     # Currently just a reference to AGENTS.md
├── LOGIN_PAGE_README.md          # Documentation for the standalone login.html demo
├── README.md                     # create-next-app README
├── eslint.config.mjs             # ESLint flat config using eslint-config-next
├── login.css                     # Standalone login page styles (not used by Next.js app)
├── login.html                    # Standalone login page markup (not used by Next.js app)
├── login.js                      # Standalone login page logic (not used by Next.js app)
├── next-env.d.ts                 # Next.js TypeScript declarations
├── next.config.ts                # Next.js config (mostly empty)
├── package.json                  # Dependencies and npm scripts
├── package-lock.json             # Lockfile
├── postcss.config.mjs            # PostCSS config for Tailwind v4
├── tsconfig.json                 # TypeScript config
├── prisma/
│   ├── migrations/               # Applied PostgreSQL migrations
│   │   ├── 20260617014928_init/
│   │   └── migration_lock.toml
│   ├── schema.prisma             # Prisma schema (User, Category, Product, ProductImage, Order, OrderItem)
│   └── seed.ts                   # Seed script that creates/updates an admin user
├── public/                       # Static assets (SVGs)
└── src/
    ├── app/
    │   ├── api/auth/[...nextauth]/route.ts   # Auth.js API route (in-memory demo users)
    │   ├── login/page.tsx                    # Next.js login page (client component)
    │   ├── protected/page.tsx                # Demo protected page (client component)
    │   ├── favicon.ico
    │   ├── globals.css
    │   ├── layout.tsx                        # Root layout with SessionProvider
    │   └── page.tsx                          # Home / landing page
    ├── generated/prisma/           # Prisma generated client (gitignored, do not edit)
    └── middleware.ts               # Protects /protected/* routes by checking session cookie
```

---

## Build and run commands

All commands are defined in `package.json`.

| Command | What it does |
|---------|--------------|
| `npm run dev` | Start the Next.js development server on `http://localhost:3000` with hot reload. |
| `npm run build` | Create an optimized production build in `.next/`. |
| `npm start` | Start the production server (run `build` first). |
| `npm run lint` | Run ESLint over the project. Currently passes with no errors. |
| `npm run prisma:generate` | Regenerate the Prisma client into `src/generated/prisma`. |
| `npm run prisma:migrate` | Run Prisma Migrate in development mode (`prisma migrate dev`). |
| `npm run prisma:deploy` | Deploy pending migrations (`prisma migrate deploy`). |
| `npm run prisma:seed` | Run `prisma/seed.ts` to create/update the admin user. Requires `ADMIN_EMAIL` and `ADMIN_PASSWORD`. |
| `npm run prisma:studio` | Open Prisma Studio for browsing the database. |

### First-time setup

1. Install dependencies: `npm install` (already done if `node_modules/` exists).
2. Ensure PostgreSQL is running and accessible.
3. Create/update `.env` with at least:
   - `DATABASE_URL`
   - `NEXTAUTH_SECRET`
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD`
4. Apply migrations: `npm run prisma:deploy` (or `npm run prisma:migrate` during active development).
5. Generate the Prisma client: `npm run prisma:generate`.
6. Seed the admin account: `npm run prisma:seed`.
7. Start the dev server: `npm run dev`.

---

## Code organization and module divisions

- **`src/app/`** — Next.js App Router routes, layouts, global styles, and API handlers.
- **`src/app/api/auth/[...nextauth]/route.ts`** — Auth.js handlers (`GET`, `POST`). This is the only API route today.
- **`src/app/login/page.tsx`** — Minimal React login form that calls `signIn("credentials", ...)` from `next-auth/react`.
- **`src/app/protected/page.tsx`** — Demo page that pushes unauthenticated users to `/login` via `useSession`.
- **`src/middleware.ts`** — Edge middleware that redirects requests to `/protected/*` to `/login` when the `authjs.session-token` cookie is missing.
- **`prisma/schema.prisma`** — Single source of truth for the data model:
  - `User` (id, email unique, password, role enum `ADMIN|CUSTOMER`)
  - `Category` (id, name, slug unique)
  - `Product` (id, name, slug unique, description, price, stock, category relation)
  - `ProductImage` (id, url, product relation)
  - `Order` (id, user relation, status enum `PENDING|PAID|SHIPPED|DELIVERED|CANCELLED`, total)
  - `OrderItem` (id, order relation, product relation, quantity, price snapshot)
- **`prisma/seed.ts`** — Server-side script that upserts an admin `User` using `bcryptjs`.
- **`src/generated/prisma/`** — Auto-generated Prisma client. Do not edit by hand. Regenerate with `npm run prisma:generate`.

### Important mismatch to be aware of

The Auth.js route currently uses a hard-coded in-memory user array (`user@example.com` / `password123`) and does **not** query the Prisma `User` table. The Prisma schema, migrations, and seed script are real; the auth implementation is still a demo. Any production auth work should wire the credentials provider to the database.

---

## Code style guidelines

- **TypeScript:** Strict mode is on. Prefer explicit types for props and function signatures.
- **Imports:** Use the path alias `@/*` for `src/*` imports.
- **Formatting:** No Prettier config is present; keep consistent with the existing files (2-space indentation, semicolons, single quotes for strings where project already uses them).
- **React:** Server Components are the default. Add `"use client"` only when using client-only hooks (`useState`, `useEffect`, `useSession`, etc.).
- **Tailwind:** Utility-first. Custom theme tokens are defined in `src/app/globals.css` via `@theme inline`.
- **Prisma:** Migrations are committed to version control. The generated client (`src/generated/prisma`) is gitignored.
- **Linting:** Run `npm run lint` before committing. The config extends Next.js core web vitals and TypeScript rules.

---

## Testing instructions

There is **no test framework configured** in this project. There are no `*.test.*`, `*.spec.*`, `__tests__`, `test/`, or `tests/` files. If you add tests, choose a framework (e.g., Vitest, Jest, Playwright) and update `package.json` scripts accordingly. Until then, verify changes by:

1. Running `npm run lint`.
2. Running `npm run build` to catch TypeScript and build errors.
3. Running the development server and manually exercising routes (`/`, `/login`, `/protected`).

---

## Deployment process

- The easiest target is **Vercel** (the default for create-next-app). The `README.md` points to Vercel deployment docs.
- For other hosts, run `npm run build` then `npm start`.
- Remember to set environment variables on the host: `DATABASE_URL`, `NEXTAUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
- Run `npm run prisma:deploy` during deployment to apply migrations.
- `next.config.ts` is currently minimal; configure output mode, redirects, headers, etc. there if needed.

---

## Security considerations

- **`.env` contains secrets.** It is gitignored by default. Never commit secrets.
- **Auth demo is not production-ready.** The credentials provider in `src/app/api/auth/[...nextauth]/route.ts` uses a hard-coded in-memory user. Replace it with database-backed authentication before going live.
- **Passwords in the DB are hashed with `bcryptjs`.** The seed script hashes `ADMIN_PASSWORD` with a cost factor of 12.
- **Middleware protection is cookie-only.** `src/middleware.ts` checks for the presence of `authjs.session-token`. It does not validate token contents server-side; full authorization checks should happen in Server Components or API routes.
- **Standalone login demo stores email in `localStorage`.** The `login.html` / `login.js` files remember the user's email locally; this is acceptable for a UI demo but should not be used for real credentials.
- **Input validation is minimal.** The Next.js login page does not show server-side validation; the standalone login page only has client-side regex/email checks.
- **CORS / CSRF / rate limiting are not implemented.** Add these before exposing the app to real users.

---

## Useful notes for agents

- The standalone login page (`login.html` + `login.css` + `login.js`) is documented in `LOGIN_PAGE_README.md`. It can be opened directly in a browser but is not integrated into the Next.js routing or auth flow.
- When modifying the Prisma schema, run `npm run prisma:migrate` (dev) or create a migration, then `npm run prisma:generate`.
- The generated Prisma client lives in `src/generated/prisma`; if imports from `@prisma/client` fail, regenerate it.
- If you touch Next.js runtime APIs, consult the in-repo docs at `node_modules/next/dist/docs/` rather than relying on public Next.js docs that may describe older APIs.
