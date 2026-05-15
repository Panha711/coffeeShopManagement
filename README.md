# Coffee Shop POS (Next.js + Prisma + SQLite)

## Quick start

```bash
npm install
npm run setup
npm run dev
```

Open http://localhost:3000 — sign in with **admin@coffeeshop.local** / **admin123**, or register a new account.

> **If login shows a database error:** stop the dev server (**Ctrl+C**), run `npm run setup` again, then `npm run dev`.

## Environment

Copy `.env.example` to `.env` if needed:

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="at-least-16-characters-long"
```

The SQLite file is stored at `prisma/dev.db`.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server |
| `npm run setup` | Generate Prisma client, create DB, seed data |
| `npm run db:push` | Apply schema to SQLite |
| `npm run db:seed` | Seed admin + sample drinks |
| `npm run db:studio` | Prisma Studio |
