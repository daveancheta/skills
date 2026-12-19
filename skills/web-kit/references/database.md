# Database: Drizzle ORM on Neon or Supabase

Both options are plain Postgres. One Drizzle setup works for both; only the connection strings and a few operational notes differ. Ask the user which one they want before writing any of this.

## 1. Install

```bash
npm install drizzle-orm postgres
npm install -D drizzle-kit dotenv
```

Commit `package-lock.json` with the dependency changes.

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

## 6. Dashboard project CRUD

Use one implementation of `server/projects.ts` for the selected database. Only server code calls these functions. The API and page below take the owner ID from Better Auth. Both implementations return only project IDs and names.

### Neon with Drizzle

```ts
import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { projects } from "@/db/app";

const fields = { id: projects.id, name: projects.name };
const owned = (owner: string, id: string) =>
  and(eq(projects.userId, owner), eq(projects.id, id));

export async function listProjects(owner: string) {
  return db.select(fields).from(projects).where(eq(projects.userId, owner))
    .orderBy(desc(projects.createdAt));
}

export async function createProject(owner: string, name: string) {
  return (await db.insert(projects).values({ userId: owner, name }).returning(fields))[0];
}

export async function renameProject(owner: string, id: string, name: string) {
  return (await db.update(projects).set({ name, updatedAt: new Date() })
    .where(owned(owner, id)).returning(fields))[0];
}

export async function deleteProject(owner: string, id: string) {
  return (await db.delete(projects).where(owned(owner, id)).returning(fields))[0];
}
```

### Supabase with Supabase JS

For Supabase projects only, run `npm install @supabase/supabase-js`. Add `SUPABASE_URL` and `SUPABASE_SECRET_KEY` to the generated app's environment template and startup checks. Get the project URL and server secret from the Supabase dashboard. Follow the [Data API permissions](#8-supabase-notes) below before exposing the table.

```ts
import "server-only";
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY;
if (!url || !secret) throw new Error("Missing Supabase server configuration");
const supabase = createClient(url, secret, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
});
const projects = () => supabase.from("projects");
const fields = "id,name";

export async function listProjects(owner: string) {
  const { data } = await projects().select(fields).eq("user_id", owner)
    .order("created_at", { ascending: false }).throwOnError();
  return data ?? [];
}

export async function createProject(owner: string, name: string) {
  const { data } = await projects().insert({ user_id: owner, name })
    .select(fields).single().throwOnError();
  return data;
}

export async function renameProject(owner: string, id: string, name: string) {
  const { data } = await projects().update({ name, updated_at: new Date().toISOString() })
    .eq("user_id", owner).eq("id", id).select(fields).maybeSingle().throwOnError();
  return data;
}

export async function deleteProject(owner: string, id: string) {
  const { data } = await projects().delete().eq("user_id", owner).eq("id", id)
    .select(fields).maybeSingle().throwOnError();
  return data;
}
```

### Shared API in `app/api/projects/route.ts`

Use GET to list projects, POST with `{ name }` to create, PATCH with `{ id, name }` to rename and DELETE with `{ id }` to remove. Mutations accept same-origin browser requests with JSON bodies.

```ts
import { getSession } from "@/server/session";
import { listProjects, createProject, renameProject, deleteProject } from "@/server/projects";

const fail = (error: string, status: number) => Response.json({ error }, { status });
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

async function handle(request: Request) {
  const session = await getSession();
  if (!session) return fail("Sign in again.", 401);
  const owner = session.user.id;
  const method = request.method;
  try {
    if (method === "GET") {
      return Response.json(await listProjects(owner), { headers: { "Cache-Control": "private, no-store" } });
    }
    if (request.headers.get("origin") !== process.env.NEXT_PUBLIC_APP_URL) {
      return fail("Invalid origin.", 403);
    }
    if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
      return fail("Expected JSON.", 415);
    }
    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) return fail("Invalid data.", 400);
    const id = "id" in body && typeof body.id === "string" ? body.id : "";
    const name = "name" in body && typeof body.name === "string" ? body.name.trim() : "";
    if (method !== "POST" && !uuid.test(id)) return fail("Invalid project ID.", 400);
    if (method !== "DELETE" && (!name || name.length > 100)) {
      return fail("Enter a project name of 1 to 100 characters.", 400);
    }
    const row = method === "POST" ? await createProject(owner, name)
      : method === "PATCH" ? await renameProject(owner, id, name)
      : await deleteProject(owner, id);
    return row ? Response.json(row, { status: method === "POST" ? 201 : 200 })
      : fail("Project not found.", 404);
  } catch {
    return fail("Could not access projects. Try again.", 500);
  }
}

export { handle as GET, handle as POST, handle as PATCH, handle as DELETE };
```

Set `NEXT_PUBLIC_APP_URL` to the exact browser origin without a trailing slash.

### Dashboard in `app/(dashboard)/dashboard/page.tsx`

Read directly on the server and refresh after each successful mutation. Use the route's loading and error boundaries for the initial read.

```tsx
import { requireSession } from "@/server/session";
import { listProjects } from "@/server/projects";
import { ProjectList } from "@/components/dashboard/project-list";

export default async function Dashboard() {
  const session = await requireSession();
  const rows = await listProjects(session.user.id);
  return <main><h1>Projects ({rows.length})</h1><ProjectList rows={rows} /></main>;
}
```

### Controls in `components/dashboard/project-list.tsx`

```tsx
"use client";

import { useTransition, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Project = { id: string; name: string };

export function ProjectList({ rows }: { rows: Project[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  function save(method: "POST" | "PATCH" | "DELETE", form?: HTMLFormElement, id?: string) {
    const name = form ? new FormData(form).get("name") : undefined;
    setError("");
    start(async () => {
      try {
        const response = await fetch("/api/projects", {
          method, headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, name }),
        });
        if (!response.ok) {
          setError((await response.json()).error || "Request failed.");
          return;
        }
        if (method === "POST") form?.reset();
        router.refresh();
      } catch {
        setError("Could not reach the server. Try again.");
      }
    });
  }

  return (
    <fieldset disabled={pending} aria-busy={pending}>
      <form onSubmit={e => { e.preventDefault(); save("POST", e.currentTarget); }}>
        <label htmlFor="new-project">Project name</label>
        <Input id="new-project" name="name" required maxLength={100} />
        <Button type="submit">Add project</Button>
      </form>
      {error && <p role="alert">{error}</p>}
      {!rows.length && <p>Add your first project above.</p>}
      <ul>{rows.map(row => (
        <li key={row.id}>
          <form onSubmit={e => { e.preventDefault(); save("PATCH", e.currentTarget, row.id); }}>
            <Input key={row.name} name="name" aria-label={"Rename " + row.name}
              defaultValue={row.name} required maxLength={100} />
            <Button type="submit">Save</Button>
            <Button type="button" variant="outline" onClick={() => {
              if (window.confirm("Delete " + row.name + "?")) save("DELETE", undefined, row.id);
            }}>Delete</Button>
          </form>
        </li>
      ))}</ul>
    </fieldset>
  );
}
```

## 7. Neon notes

- Runtime `DATABASE_URL`: the pooled connection string (host contains `-pooler`).
- Migrations `DATABASE_URL_DIRECT`: the direct string without `-pooler`.
- Neon branches are cheap: suggest one branch per preview environment.
- `@neondatabase/serverless` with `drizzle-orm/neon-http` exists for runtimes that cannot open TCP sockets (for example Edge). Do not use it by default: it is a different driver, and interactive transactions are not available over HTTP. Only switch if the user needs Edge, and check the Drizzle and Better Auth docs first.

## 8. Supabase notes

- Use Supabase JS for the application API. Keep Better Auth on its Drizzle adapter and use Drizzle Kit for migrations.
- Runtime `DATABASE_URL`: the transaction pooler (port `6543`). The `prepare: false` option above is required.
- Migrations `DATABASE_URL_DIRECT`: the direct connection (`db.<ref>.supabase.co:5432`), or the session pooler if the network is IPv4 only.
- Keep the [Data API](https://supabase.com/docs/guides/api/securing-your-api) enabled for projects. Apply the following permissions in the migration that creates these tables. Include any additional Better Auth plugin tables. Keep auth tables accessible only through the trusted database connection.
- The [server secret](https://supabase.com/docs/guides/getting-started/api-keys) bypasses RLS. Never expose it to the browser. Always scope operations to the Better Auth session as shown above.

```sql
alter table public.projects enable row level security;
revoke all on public.projects from anon, authenticated, public;
grant select, insert, update, delete on public.projects to service_role;
revoke all on public."user", public.session, public.account, public.verification
  from anon, authenticated, public, service_role;
```

## 9. Verification

- `npm run db:generate` produces SQL with the auth tables and app tables.
- `npm run db:migrate` succeeds against `DATABASE_URL_DIRECT`.
- Test create, list, rename and delete on the selected backend. Verify 401 without a session, 400 for blank names and 404 when another user attempts a rename or deletion. Confirm the original row remains unchanged.
- No connection string appears in client bundles or logs.
