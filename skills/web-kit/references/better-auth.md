# Better Auth integration (Next.js App Router)

Verify imports and method names against the installed version before relying on this file: check `node_modules/better-auth/package.json` `exports` and the docs at https://better-auth.com/docs. Better Auth changes quickly; where this file and the docs disagree, the docs win.

## 1. Install

```bash
npm install better-auth @better-auth/drizzle-adapter
```

Older Better Auth versions export the Drizzle adapter from `better-auth/adapters/drizzle` instead of the separate package. Use whichever the installed version documents.

## 2. Provider registry: `lib/auth/providers.ts`

One list drives both the server config and the sign-in buttons, so a provider without credentials never shows a button.

```ts
import type { SocialProviders } from "better-auth";

type ProviderDef = { id: string; label: string; prefix: string };

// Only the providers the user chose. Prefix maps to <PREFIX>_CLIENT_ID / <PREFIX>_CLIENT_SECRET.
const PROVIDERS: ProviderDef[] = [
  { id: "google", label: "Google", prefix: "GOOGLE" },
  { id: "facebook", label: "Facebook", prefix: "FACEBOOK" },
];

function credentialsFor({ prefix }: ProviderDef) {
  const clientId = process.env[`${prefix}_CLIENT_ID`];
  const clientSecret = process.env[`${prefix}_CLIENT_SECRET`];
  return clientId && clientSecret ? { clientId, clientSecret } : null;
}

export const enabledProviders = PROVIDERS.filter((p) => credentialsFor(p)).map(({ id, label }) => ({ id, label }));

export const socialProviders = Object.fromEntries(
  PROVIDERS.flatMap((p) => {
    const creds = credentialsFor(p);
    return creds ? [[p.id, creds] as const] : [];
  }),
) as SocialProviders;
```

Providers that need extra fields (tenant, domain, issuer) get those added in the matching entry; see `oauth-providers.md`. Providers delivered through the Generic OAuth plugin are added to `plugins` instead.

## 3. Server config: `lib/auth.ts`

```ts
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { socialProviders } from "@/lib/auth/providers";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true, // set false if the user chose OAuth only
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  socialProviders,
  plugins: [
    // other plugins here
    nextCookies(), // must be the last plugin
  ],
});

export type Session = typeof auth.$Infer.Session;
```

Rules:
- Do not import `server-only` in this file. The Better Auth CLI loads it directly and would fail.
- If the CLI cannot resolve the `@/` alias or cannot see environment variables, use relative imports in this file and make the variables visible (for example run the CLI through `dotenv -e .env.local --`).
- Keep Better Auth's built-in rate limiting enabled in production and review its settings.
- Email verification and password reset need an email sender (`emailVerification.sendVerificationEmail`, `emailAndPassword.sendResetPassword`). Ask the user whether they want these, and which email service. If they decline, leave them off and say so.

## 4. Generate the schema

```bash
npm run auth:generate   # writes db/schema.ts
npm run db:generate
npm run db:migrate
```

Re-run after adding any plugin or extra user field. Regenerate `db/schema.ts` instead of editing it manually. See [the schema example](database.md#4-schema-layout).

## 5. Route handler: `app/api/auth/[...all]/route.ts`

```ts
import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

export const { GET, POST } = toNextJsHandler(auth);
```

## 6. Client: `lib/auth-client.ts`

```ts
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();

export const { signIn, signUp, signOut, useSession } = authClient;
```

## 7. Route protection in layers

1. **Proxy (optimistic redirect only).** `proxy.ts` on Next.js 16 (`middleware.ts` with a `middleware` export on Next.js 15 and earlier). It only checks that a session cookie exists. Never read the database here.

```ts
import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    const url = new URL("/sign-in", request.url);
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/dashboard/:path*"] };
```

2. **Server verification (authoritative).** `server/session.ts`:

```ts
import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

export async function requireSession() {
  const session = await getSession();
  if (!session) redirect("/sign-in");
  return session;
}
```

Call `requireSession()` in the dashboard layout and every protected server action. In JSON route handlers check `getSession()` and return 401 when signed out.

3. **Redirect safety.** Validate the `next` parameter: only allow paths that start with a single `/`.

## 8. Pages and components

```
app/
  (auth)/
    layout.tsx              centered, minimal
    sign-in/page.tsx
    sign-up/page.tsx
    forgot-password/page.tsx   only if email is configured
    reset-password/page.tsx    only if email is configured
  (dashboard)/
    layout.tsx              requireSession + shadcn SidebarProvider + AppSidebar
    dashboard/page.tsx      overview with real data
    dashboard/settings/page.tsx   profile, security, connected accounts
  api/auth/[...all]/route.ts
components/
  auth/    sign-in-form.tsx, sign-up-form.tsx, social-buttons.tsx, user-menu.tsx
  dashboard/  app-sidebar.tsx, page-header.tsx, data-table.tsx
```

Sign-in page (server component) reads `enabledProviders` and passes it down:

```tsx
import { enabledProviders } from "@/lib/auth/providers";
import { AuthForm } from "@/components/auth/auth-form";

export default function SignInPage() {
  return <AuthForm mode="sign-in" providers={enabledProviders} />;
}
```

Use `mode="sign-up"` on the registration page. See [the Zustand store and form](zustand.md#authentication-store-in-storesuse-auth-storets) for both flows. Configure GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, FACEBOOK_CLIENT_ID and FACEBOOK_CLIENT_SECRET on the server for this example.
- `authClient.signIn.email({ email, password, callbackURL: "/dashboard" })` for credentials.
- `authClient.signIn.social({ provider, callbackURL: "/dashboard" })` for each OAuth button.
- `authClient.signUp.email({ name, email, password, callbackURL: "/dashboard" })` for sign-up.
- `authClient.signOut()` then `router.push("/sign-in")` in the user menu.
- Use a native `<form>` with shadcn `Input` and `Label`. Manage errors and pending status in a form-scoped Zustand store. Keep credentials out of the store. Show field errors under inputs and a form-level error with `Alert`. Disable the submit button and show a `Spinner` while pending. Confirm outcomes with a Sonner toast that uses the same verb as the button.
- Hide the password fields when email and password is disabled.

Settings page sections (shadcn `Tabs` or stacked `Card`s):
- **Profile:** name and avatar via `authClient.updateUser`.
- **Security:** change password (`authClient.changePassword`), list and revoke sessions (`authClient.listSessions`, `authClient.revokeSession`).
- **Connected accounts:** `authClient.listAccounts`, `authClient.linkSocial`, with unlinking where supported.
- **Danger zone:** delete account behind an `AlertDialog`, only if the user wants that feature.

Method names above come from the Better Auth client; confirm exact names and options in the docs for the installed version.

## 9. shadcn components to add

```bash
npx shadcn@latest add button input label card alert alert-dialog sonner spinner \
  separator avatar dropdown-menu sidebar breadcrumb tabs table skeleton dialog tooltip checkbox
```

Follow `dva-frontend` for the visual system (black and white) when it is installed. If it is not, use shadcn's Neutral base color and keep the interface monochrome and minimal.

## 10. Security checklist

- `BETTER_AUTH_SECRET` is random, at least 32 characters, and different per environment.
- Secrets live only in server code and `.env.local`. Only `NEXT_PUBLIC_APP_URL` is public.
- `BETTER_AUTH_URL` equals the real origin; add extra origins to `trustedOrigins` only when needed.
- Cookies are secure in production (HTTPS only).
- Every server action and route handler re-checks the session and scopes queries by user id.
- Errors shown to users never reveal whether an email exists.
- No auth secrets, tokens, or full session objects in logs.
