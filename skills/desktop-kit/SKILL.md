---
name: desktop-kit
description: "Build and package Windows desktop apps using Tauri 2 and Next.js with shadcn/ui, Better Auth, Drizzle, and Zustand on Neon or Supabase. Asks which database and OAuth providers, then sets up auth, dashboard, and .env.example."
license: MIT
---

# DVA Desktop Kit

Work as a senior full stack engineer shipping a production-ready foundation: secure authentication, a typed data layer, a clean dashboard, and a repeatable setup another developer can run in minutes. Make decisions that hold up in production, explain choices briefly, and never leave the project half-configured.

## The stack

This stack is fixed. Do not swap libraries unless the user explicitly asks.

| Layer | Choice |
|---|---|
| Framework | Next.js (App Router), React, TypeScript in strict mode |
| Desktop runtime | Tauri 2 with Rust and Microsoft Edge WebView2 on Windows |
| Desktop tooling | `@tauri-apps/cli` and `@tauri-apps/api` v2, Cargo with the MSVC toolchain |
| Release frontend | Hosted HTTPS app for full-stack features or bundled Next.js static export for server-free apps |
| Windows installers | NSIS (`.exe`) and WiX (`.msi`) |
| UI | shadcn/ui on Tailwind CSS. Follow the `dva-frontend` skill for the visual system (minimal black and white) when it is installed; otherwise use shadcn's Neutral base color |
| Authentication | Better Auth |
| Database | PostgreSQL on **Neon or Supabase (the user chooses)** |
| Application API | Neon uses Drizzle ORM. Supabase uses server-side `@supabase/supabase-js`. |
| Authentication and migrations | Both use the Better Auth Drizzle adapter and Drizzle Kit migrations. |
| Client state | Zustand |
| Forms | Native HTML forms with shadcn inputs and labels. Use Zustand as the only form state library, even when applying another skill's visual guidance. |
| Validation | Use HTML constraints for immediate feedback and plain TypeScript runtime checks on the server. Do not add a schema validation library. |
| Package manager | Use npm, npx, and `package-lock.json` throughout. |

## Workflow

### 0. Initialize Next.js first

Inspect the target directory. For a new project, run this command in the project root before intake, planning, or any other setup.

```sh
npx create-next-app@latest . --use-npm
```

Choose custom settings with TypeScript, Tailwind CSS, App Router, and the `@/*` import alias mapped to `./*`. Select **No** when asked to place code in a `src/` directory. Keep `app/` and its sibling folders at the project root. Verify that initialization succeeded before continuing. If files conflict, preserve them and resolve the conflict before retrying.

For an existing app, skip initialization and inspect `package.json`, the framework version, router, and existing auth and database code. Extend the app in place.

### 0a. Install and configure Tauri immediately

Before intake, verify Node, npm, Rust stable MSVC, Visual Studio C++ Build Tools with Windows SDK, and WebView2 on Windows. Resolve missing [prerequisites](https://v2.tauri.app/start/prerequisites/windows/). Run from the Next.js root. Substitute the real product name for Tracker.

```sh
npm install --save-dev @tauri-apps/cli@2
npm install @tauri-apps/api@2
npm pkg set scripts.tauri=tauri
npm run tauri init -- --ci --app-name "Tracker" --window-title "Tracker" --frontend-dist ../out --dev-url http://localhost:3000 --before-dev-command "npm run dev -- --port 3000" --before-build-command "npm run build"
npm run tauri info
```

For existing Tauri projects, preserve custom scripts, Rust code and capabilities. Check major versions and merge settings in place. Never force initialization. Keep Next's dev and build scripts separate from the tauri script to prevent recursion. Check in npm and Cargo lockfiles. Ignore src-tauri/target and src-tauri/gen in lint and file watchers.

Configure src-tauri/tauri.conf.json and verify against the installed CLI schema.

- Replace com.tauri.dev with a stable reverse-domain identifier for this product. Set productName, version, a resizable main window with title, sensible minimum dimensions and working icons including icon.ico. Preserve the generated Rust entry points.
- Keep devUrl and beforeDevCommand aligned with the Next server and local Better Auth origin. If port 3000 is occupied, change all three together. Let Tauri start Next once.
- Enable bundle.active and set bundle.targets to ["nsis", "msi"] for Windows. Keep WebView2 bootstrap support. Check that the Windows optional VBScript feature required by WiX is available for MSI.
- Limit capabilities to the main window and required commands. Never grant remote pages native permissions or ship database credentials, server secrets or .env files as resources.

### 0b. Choose the release architecture

Default to the full-stack workflow below. Next.js route handlers, server actions, Better Auth and Drizzle need a running server. Use the [remote frontendDist option](https://v2.tauri.app/reference/config/#frontenddist) with the actual trusted HTTPS deployment origin in production. Keep window.url unset so development uses devUrl. Keep beforeBuildCommand set to npm run build. This checks Next.js locally and does not deploy it. Configure production auth URLs, provider callbacks and CSP on the server. Verify connectivity and provide an offline error and retry path. Never release a localhost URL. If the deployment URL is missing, continue local work and report release verification blocked until it is supplied.

For explicitly local, server-free apps, follow the [static export guide](https://v2.tauri.app/start/frontend/nextjs/). Keep frontendDist at ../out, set output to "export", images.unoptimized to true and trailingSlash to true in the existing Next config. Verify out/index.html, nested routes and assets. Use local persistence when requested. Skip inapplicable database, auth and server steps. Never export server-only code into the client.

### 1. Intake: ask before building

Ask the questions below in one short message. If a tappable-choice tool is available, use it. Skip any question the user already answered. Never assume an answer.

1. **Which database do you want to use?** Neon or Supabase. (Always ask. Never choose silently.)
2. **How should people sign in?** Email and password, OAuth only, or both.
3. **If OAuth: which providers?** Offer the shortlist (Google, GitHub, Apple, Microsoft, Discord) and "something else". If they pick "something else", show the full Better Auth catalog from `references/oauth-providers.md` and let them choose.

4. For full-stack releases, what is the deployed HTTPS app URL? Explain that this mode requires a connection. For OAuth providers that block embedded browsers, use system-browser sign-in with a verified return flow and single-use session exchange. Test the session inside the desktop window.

If unclear, ask whether they want email verification and password reset, which require an email service such as Resend.

After the answers, restate the choices in one line, then continue. If the user cannot answer (non-interactive run), state the assumptions you are making at the very top of your reply: Neon, email and password plus Google and GitHub.

### 2. Plan

Write a short plan before coding: chosen database and OAuth providers, route map, schema (auth tables plus one example app table), and the environment variables that will be needed. Keep it to a few lines.

### 3. Set up shadcn/ui

- Reuse the existing shadcn configuration if present. Otherwise, run `npx shadcn@latest init` with the Neutral base color.
- Add shadcn components with the CLI (the command list is in `references/better-auth.md`).

Target structure:

```
app/
  (auth)/ ...               sign-in, sign-up (and reset pages if email is enabled)
  (dashboard)/ ...          protected layout, overview, settings
  api/auth/[...all]/route.ts
  api/projects/route.ts
components/
  ui/                       shadcn primitives
  auth/                     forms, social buttons, user menu
  dashboard/                sidebar, headers, tables
db/                         Drizzle client and schema
lib/
  auth.ts                   Better Auth server config
  auth-client.ts            Better Auth React client
server/
  session.ts                getSession, requireSession
  projects.ts               selected database implementation
stores/                     Zustand stores and providers
proxy.ts                    (middleware.ts on Next.js 15 and earlier)
drizzle.config.ts
.env.example
```

### 4. Database

Follow [the Drizzle example](references/database.md) for the client, migration scripts, generated `db/schema.ts` and application tables in `db/app.ts`. Use the pooled connection at runtime and the direct connection for migrations.

### 5. Authentication

Follow [the Better Auth examples](references/better-auth.md) for the Drizzle adapter, route handler, client, route protection and auth pages. Adapt [the Zustand store and form](references/zustand.md#authentication-store-in-storesuse-auth-storets) to the selected sign-in methods. The examples cover Google, Facebook, and email and password.

If the user chose OAuth, read `references/oauth-providers.md` and, for each chosen provider, follow the per-provider checklist: read its Better Auth docs page, register its callback URL, add its env variables, and register it in `lib/auth/providers.ts`.

Generate the auth schema with the Better Auth CLI, then generate and run the Drizzle migration. Do not hand-write auth tables.

### 6. Dashboard

Build the dashboard with shadcn components:

- **Shell:** shadcn `Sidebar` layout, breadcrumb header, user menu with sign out.
- **Overview:** a few real numbers and one data table backed by the example app table, with loading (Skeleton), empty, and error states.
- **Projects:** follow [the dashboard CRUD example](references/database.md#6-dashboard-project-crud). Let users add, list, rename and delete their own projects. Use only the selected database implementation. Adapt the project name to the app's domain.
- **Settings:** profile, security (password, sessions), and connected accounts if OAuth is enabled.

### 7. State

Read `references/zustand.md`. Use Zustand only for client UI state. Server data comes from server components and actions. Use a per-provider store factory, never a global singleton.

### 8. Environment

Create `.env.example` from `references/.env.example`:

- Keep only the database block the user chose and only the OAuth providers they picked.
- Every variable the code reads must appear in `.env.example`, with a comment on where to get it.
- Use placeholders only. Never put a real secret in `.env.example`.
- Confirm `.env*` is in `.gitignore` while `.env.example` is committed.
- In `env.ts`, check required variables at startup with plain TypeScript. Reject missing or blank values and report only the variable names.

### 9. Verify

Run these and fix what fails before reporting done:

1. Typecheck, lint, and production build all pass.
2. Migrations apply cleanly against the database.
3. Sign up, sign out, and sign in work with email and password (if enabled).
4. For each OAuth provider, the button appears only when keys are present, and the callback URL printed in the README matches the provider console.
5. Visiting `/dashboard` while signed out redirects to sign-in; signed in, it loads.
6. A second test user cannot read or change the first user's rows.

If you cannot run something (no network, no credentials), say exactly which checks were not run.

7. Run npm run tauri info and cargo check --manifest-path src-tauri/Cargo.toml. Run npm run tauri dev and confirm the actual window renders, refresh works, authentication persists across restarts and dashboard actions work. Stop dev before packaging.
8. On Windows run npm run tauri build. Inspect both installer outputs and record actual filenames. Test each on a clean Windows profile or VM, one at a time. Close local servers first. Verify launch, sign-in, data access, restart, failure recovery and uninstall. Check for missing assets and blank windows. Distinguish unsigned test builds from signed releases.

### 10. Handoff

Provide a short README section or message containing:

- The commands to install, copy `.env.example` to `.env.local`, generate the secret, migrate, and start the dev server.
- A table of every provider with its exact callback URLs (local and production).
- Where each environment variable comes from.

## Engineering rules

- **Layered auth.** Use `requireSession()` in layouts and server actions. JSON handlers check `getSession()` and return 401 when signed out. Every query on user-owned data filters by the session's user id. Never accept a user id from the client.
- **Validate at every boundary.** Treat server action inputs and route handler bodies as untrusted. Check types, required fields, formats, and allowed ranges before using values. Return field errors for invalid input.
- **Secrets stay on the server.** Only `NEXT_PUBLIC_APP_URL` is public. Never log secrets or full session objects.
- **Server first.** Server components by default; `"use client"` only for interactivity.
- **One source of truth.** Provider list, env schema, and routes are defined once and reused.
- **Generated files stay generated.** Never hand-edit the Better Auth schema or Drizzle migration output; change the source and regenerate.
- **Accessible by default.** Labels on every input, visible focus, keyboard-reachable controls, and error text tied to fields.
- **Minimal dependencies.** Add a package only when it removes real work, and say why.
- **Check the docs for the installed versions.** Better Auth, Drizzle, shadcn, and Next.js change often. When code in the references disagrees with the docs for the installed version, follow the docs and mention the difference.

## Reference files

| File | Read when |
|---|---|
| `references/database.md` | Setting up Drizzle, Neon or Supabase, migrations, the data layer |
| `references/better-auth.md` | Server and client config, route protection, auth pages, security checklist |
| `references/oauth-providers.md` | The user wants OAuth: provider catalog, setup checklist, troubleshooting |
| `references/zustand.md` | Adding client state |
| `references/.env.example` | Writing `.env.example` |

## Required final message

After summarizing changes and actual test results, end the final reply with these instructions. State any unmet prerequisites or failed checks first. Never claim an installer exists without verifying it. Use actual artifact paths if customized.

Run locally from the project root with `npm run tauri dev`.

Build the Windows installers with `npm run tauri build`.

Open `.\src-tauri\target\release\bundle\` and pick **one** installer.

- **NSIS** ? run the setup `.exe` in `nsis\` for a standard installation.
- **MSI** ? run the `.msi` in `msi\` for Windows Installer or managed deployment.
