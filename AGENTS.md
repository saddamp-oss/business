# Ecommerce Business — Agent Guide

> **Next.js version warning:** This project runs **Next.js 16.2.6**. APIs, conventions, and file structure may differ from older Next.js versions. Before changing code, read the relevant guide in `node_modules/next/dist/docs/` and pay attention to deprecation notices from the build/dev server.

This document is a concise, factual guide for AI coding agents working on the `ecommerce-business` repository. It reflects the current state of the codebase, not a future target architecture.

---

## Project Overview

`ecommerce-business` is a Next.js web application bootstrapped with `create-next-app`. It currently contains:

- A default Next.js landing page (`src/app/page.tsx`).
- A credentials-based login flow skeleton (`src/app/login/page.tsx`, `src/app/api/auth/[...nextauth]/route.ts`).
- A protected page skeleton (`src/app/protected/page.tsx`).
- A Prisma schema for a PostgreSQL-backed ecommerce domain (`prisma/schema.prisma`).
- Standalone HTML/CSS/JS login-page prototypes at the repository root (`login.html`, `login.css`, `login.js`) that are **not** wired into the Next.js app.

The project is in an early/prototype state and has several known issues (see [Known Issues / Gotchas](#known-issues--gotchas)).

---

## Technology Stack

| Layer | Technology | Notes |
|-------|------------|-------|
| Framework | Next.js 16.2.6 | App Router, TypeScript, Turbopack enabled by default. |
| UI Library | React 19.2.4 | Uses client components where needed (`"use client"`). |
| Language | TypeScript 5 | Strict mode enabled. |
| Styling | Tailwind CSS v4 | Configured via `@tailwindcss/postcss` in `postcss.config.mjs`. |
| Fonts | Geist / Geist Mono | Loaded via `next/font/google` in `src/app/layout.tsx`. |
| ORM | Prisma 6.19.3 | `@prisma/client` is installed; schema targets PostgreSQL. |
| Password hashing | bcryptjs 3.0.3 | Used in the auth API route. |
| Linting | ESLint 9 with `eslint-config-next` | See `eslint.config.mjs`. |
| Package manager | npm | `package-lock.json` is present. |

---

## Project Structure

```text
.
├── prisma/
│   └── schema.prisma          # PostgreSQL schema (User, Category, Product, Order, etc.)
├── public/                    # Static assets (Next.js logo, Vercel logo, etc.)
├── src/
│   ├── app/
│   │   ├── api/auth/[...nextauth]/route.ts   # Auth API handler skeleton
│   │   ├── login/page.tsx     # Next.js login page
│   │   ├── protected/page.tsx # Protected client page
│   │   ├── globals.css        # Tailwind / global styles
│   │   ├── layout.tsx         # Root layout with Geist fonts
│   │   └── page.tsx           # Default landing page
│   ├── generated/prisma/      # Generated Prisma client (gitignored but currently present)
│   └── middleware.ts          # Redirects unauthenticated users from /protected
├── .env                       # DATABASE_URL (and any other env vars)
├── eslint.config.mjs
├── login.html / login.css / login.js / LOGIN_PAGE_README.md
├── next.config.ts
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

### Path aliases

`tsconfig.json` maps `@/*` to `./src/*`. Prefer `@/` imports for source code.

---

## Build, Dev and Lint Commands

All commands are defined in `package.json`:

```bash
# Start the development server (default port 3000)
npm run dev

# Create a production build
npm run build

# Start the production server (requires build first)
npm run start

# Run ESLint
npm run lint
```

There are no test, format, or Prisma generate scripts yet.

---

## Database & ORM

- Prisma schema: `prisma/schema.prisma`.
- Provider: `postgresql`.
- Connection string is read from `DATABASE_URL` in `.env`.
- Generator: `prisma-client-js` with **no explicit `output`**. A generated client also exists at `src/generated/prisma`, but that directory is listed in `.gitignore`.
- If you change the schema, regenerate the client with:

  ```bash
  npx prisma generate
  ```

  If you need the generated client to live under `src/generated/prisma`, pass `--output` or add an `output` directive to the generator block.

### Current schema models

- `User` (id, email, password, role, orders)
- `Category` (id, name, slug, products)
- `Product` (id, name, slug, price, stock, category, images, orderItems)
- `ProductImage` (id, url, product)
- `Order` (id, user, status, total, items)
- `OrderItem` (id, order, product, quantity, price)

Enums: `Role` (`ADMIN`, `CUSTOMER`), `OrderStatus` (`PENDING`, `PAID`, `SHIPPED`, `DELIVERED`, `CANCELLED`).

**Note:** No source code currently queries the Prisma client. The auth route uses a hard-coded, in-memory user array instead.

---

## Authentication

The app attempts to use `next-auth`, but **the `next-auth` package is not installed** and is not listed in `package.json`.

Relevant files:

- `src/app/api/auth/[...nextauth]/route.ts` — exports `POST = NextAuth({...})` using `CredentialsProvider`, bcryptjs, and JWT sessions.
- `src/app/login/page.tsx` — calls `signIn("credentials", ...)` from `next-auth/react`.
- `src/app/protected/page.tsx` — calls `useSession()` from `next-auth/react`.
- `src/middleware.ts` — checks for a `next-auth.session-token` cookie and redirects to `/login` for `/protected` routes.

To make the auth flow functional you will typically need to:

1. Install the correct version of `next-auth` (or Auth.js) compatible with Next.js 16 / React 19.
2. Export the correct route handlers (`GET`/`POST`) for the App Router catch-all route.
3. Add a `SessionProvider` in the root layout (or a client auth provider) so `useSession`/`signIn` work.
4. Ensure `NEXTAUTH_SECRET` is set in `.env` (the route reads `process.env.NEXTAUTH_SECRET`).

Current hard-coded demo credentials in `route.ts`:

- Email: `user@example.com`
- Password: `password123`

---

## Routing & Middleware

- The app uses the **App Router** (`src/app`).
- `src/middleware.ts` protects `/protected/*` by redirecting to `/login` when the `next-auth.session-token` cookie is absent.
- **Deprecation notice:** As of Next.js 16, the `middleware` file convention is deprecated in favor of `proxy`. The dev/build server emits a warning about this.

---

## Styling

- Global styles live in `src/app/globals.css`.
- Tailwind CSS v4 is imported with `@import "tailwindcss";`.
- Custom theme tokens are defined with `@theme inline` and CSS variables (`--background`, `--foreground`, `--font-sans`, `--font-mono`).
- Dark mode is supported via `prefers-color-scheme: dark`.
- The standalone `login.css` is only used by `login.html` and is unrelated to the Next.js app styles.

---

## Testing

There is **no test framework** configured. The repository contains no `*.test.*`, `*.spec.*`, `jest.config.*`, `vitest.config.*`, `playwright.config.*`, or `cypress.config.*` files. No test script exists in `package.json`.

---

## Code Style & Linting

- ESLint 9 is configured in `eslint.config.mjs`.
- It extends `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`.
- Explicit global ignores are set for `.next/**`, `out/**`, `build/**`, and `next-env.d.ts`.
- TypeScript strict mode is enabled.
- `next-env.d.ts` is auto-generated and should not be edited.

### Current lint status

Running `npm run lint` currently reports one error:

```text
src/app/protected/page.tsx:12:31
Avoid calling setState() directly within an effect
```

---

## Deployment

- The README suggests deployment on Vercel.
- Next.js build output goes to `.next/`; `out/` and `build/` are ignored.
- Ensure required environment variables (at minimum `DATABASE_URL` and `NEXTAUTH_SECRET`) are configured in the deployment environment.

---

## Security Considerations

- `.env` and `.env*` files are gitignored. Do not commit secrets.
- The current auth route stores a hard-coded password hash in source code (`bcrypt.hashSync("password123", 10)`). This is only acceptable for local demos.
- No rate limiting, CSRF tokens, or input sanitization are implemented yet.
- The standalone `login.html`/`login.js` stores the remembered email in `localStorage` and includes social-login placeholder buttons that do nothing. Its own README (`LOGIN_PAGE_README.md`) lists production security recommendations.
- Use HTTPS and secure, `HttpOnly` cookies for any real authentication flow.

---

## Known Issues / Gotchas

1. **`next-auth` is imported but not installed.** `npm run build` fails with `Module not found: Can't resolve 'next-auth'`.
2. **Auth route handler export is likely incorrect** for the App Router. It currently does `export const POST = NextAuth({...})`; NextAuth/App-Router integrations normally export both `GET` and `POST` handlers.
3. **No `SessionProvider`** is present in `src/app/layout.tsx`, so `useSession`/`signIn` will not function even if `next-auth` is installed.
4. **`NEXTAUTH_SECRET` may not be set** in `.env`. The auth route reads it but the current `.env` only confirms `DATABASE_URL`.
5. **`src/middleware.ts` uses the deprecated `middleware` convention.** Next.js 16 recommends using `proxy` instead.
6. **`src/app/protected/page.tsx` triggers a lint error** because it calls `setState` directly inside a `useEffect` body.
7. **The Prisma client in `src/generated/prisma` is gitignored but currently committed.** Regenerating Prisma will rewrite these files; be careful not to rely on uncommitted generated code.
8. **Standalone login files are not integrated.** `login.html`, `login.css`, `login.js`, and `LOGIN_PAGE_README.md` are static prototypes at the repo root. The running Next.js app serves `src/app/login/page.tsx`, not `login.html`.

---

## Useful Resources

- Next.js docs bundled with this install: `node_modules/next/dist/docs/`
- Prisma schema: `prisma/schema.prisma`
- Environment variables: `.env` (ignored by git)
- README for standalone login prototype: `LOGIN_PAGE_README.md`
