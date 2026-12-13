---
paths:
  - "db/**"
  - "drizzle/**"
  - "drizzle.config.ts"
  - "app/services/**"
---

# Database

- Schema is defined in `db/schema.ts` with Drizzle ORM. Nine tables: Users, Wallet, Categories, Types, Transactions, Transfer, UpcomingPayments, UpcomingPaymentInstances, UpcomingPaymentContributions
- Default user, wallets, categories and types are seeded by custom SQL migrations in `drizzle/`
- After changing `db/schema.ts`, run `yarn db:generate` to create a migration (`yarn db:customMigrate` for a hand-written one)
- Dates are stored as local ISO strings with offset (`formatIsoDate`) and compared as text in SQLite
- Drizzle Studio is available in `__DEV__` mode only (`db/DrizzleStudio.ts`)
- Empty `currencyCode` / `currencySymbol` (default `""`) is a supported "no currency" mode for wallets and upcoming payments. Never add validation or NOT NULL that forces a currency; if a renderer breaks on empty currency, fix the renderer
