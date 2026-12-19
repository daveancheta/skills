# Database: Drizzle ORM on Neon or Supabase

Both options are plain Postgres. One Drizzle setup works for both; only the connection strings and a few operational notes differ. Ask the user which one they want before writing any of this.

## 1. Install

```bash
pnpm add drizzle-orm postgres
pnpm add -D drizzle-kit dotenv
```

Use the project's package manager (detect from the lockfile).

## 2. Client: `db/index.ts`

```ts
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

// Reuse one client across hot reloads in development.
const globalForDb = globalThis as unknown as { pg?: ReturnType<typeof postgres> };

// prepare: false is required for transaction-mode poolers (Supabase :6543, Neon pooled endpoint)
// and is safe everywhere else.
const client = globalForDb.pg ?? postgres(url, { prepare: false });
if (process.env.NODE_ENV !== "production") globalForDb.pg = client;

export const db = drizzle(client, { schema });
export type DB = typeof db;
```

## 3. Drizzle Kit: `drizzle.config.ts`

drizzle-kit does not load Next.js env files, so load them explicitly.

```ts
import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: ".env.local" });
config(); // falls back to .env

const url = process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL;
if (!url) throw new Error("Set DATABASE_URL_DIRECT (preferred) or DATABASE_URL");

export default defineConfig({
  dialect: "postgresql",
  schema: ["./db/schema.ts", "./db/app.ts"],
  out: "./drizzle",
  dbCredentials: { url },
});
```

Migrations use the **direct** (unpooled) connection. Schema changes need a stable, statement-friendly connection that poolers may not give.

## 4. Schema layout

```
db/
  index.ts            client
  schema.ts           generated auth tables
  app.ts              application tables
```

### Example auth tables in `db/schema.ts`

This example uses Drizzle 0.45. Generate the actual schema with Better Auth. For the first generation, omit the schema imports and schema options in the database client and auth adapter until the file exists.

```ts
import { relations } from "drizzle-orm";
import { pgTable, text, timestamp, boolean, index } from "drizzle-orm/pg-core";

const timestamps = () => ({
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().$onUpdate(() => new Date()).notNull(),
});

export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  ...timestamps(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  ...timestamps(),
}, (table) => [index("session_userId_idx").on(table.userId)]);

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  ...timestamps(),
}, (table) => [index("account_userId_idx").on(table.userId)]);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  ...timestamps(),
}, (table) => [index("verification_identifier_idx").on(table.identifier)]);

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
}));
export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}));
export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] }),
}));
```

`app.ts` conventions:

```ts
import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { user } from "./schema";

export const projects = pgTable("projects", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
```

- Better Auth tables use string ids, so foreign keys to `user.id` are `text`.
- Snake_case column names in the database, camelCase in TypeScript.
- `timestamp(..., { withTimezone: true })` for every time column.
- Index every foreign key and every column used in a frequent filter.
- Verify the exact export name of the user table in the generated `schema.ts` before referencing it.

## 5. Scripts (`package.json`)

```json
{
  "scripts": {
    "auth:generate": "npx auth@latest generate --output db/schema.ts",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:studio": "drizzle-kit studio"
  }
}
```

Workflow after any auth config or plugin change: `auth:generate`, then `db:generate`, then review the SQL, then `db:migrate`. Use `drizzle-kit push` only against throwaway development databases.

## 6. Data access layer

All queries live in `server/queries/*.ts` (reads) and `server/actions/*.ts` (mutations), start with `import "server-only"`, and take the user id from the session, never from client input.

```ts
import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/schema";

export async function listProjects(userId: string) {
  return db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.createdAt));
}
```

Every query that touches user-owned rows filters by `userId`.

## 7. Neon notes

- Runtime `DATABASE_URL`: the pooled connection string (host contains `-pooler`).
- Migrations `DATABASE_URL_DIRECT`: the direct string without `-pooler`.
- Neon branches are cheap: suggest one branch per preview environment.
- `@neondatabase/serverless` with `drizzle-orm/neon-http` exists for runtimes that cannot open TCP sockets (for example Edge). Do not use it by default: it is a different driver, and interactive transactions are not available over HTTP. Only switch if the user needs Edge, and check the Drizzle and Better Auth docs first.

## 8. Supabase notes

- Use Supabase as a Postgres database only. Authentication is Better Auth, not Supabase Auth.
- Runtime `DATABASE_URL`: the transaction pooler (port `6543`). The `prepare: false` option above is required.
- Migrations `DATABASE_URL_DIRECT`: the direct connection (`db.<ref>.supabase.co:5432`), or the session pooler if the network is IPv4 only.
- Drizzle connects with a database role, so Row Level Security does not protect queries made through it. Since tables in `public` can also be reached through Supabase's Data API, either turn the Data API off, or enable RLS on every table (Drizzle: `.enableRLS()`) so nothing is reachable with the anon key.
- Never ship the `service_role` key to the browser. Do not add Supabase public keys unless the project actually uses Storage or Realtime.

## 9. Verification

- `pnpm db:generate` produces SQL with the auth tables and app tables.
- `pnpm db:migrate` succeeds against `DATABASE_URL_DIRECT`.
- A small server-side read (for example listing projects) works through the pooled `DATABASE_URL`.
- No connection string appears in client bundles or logs.
