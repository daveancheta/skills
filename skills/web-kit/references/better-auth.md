# OAuth providers (Better Auth)

Use this file when the user wants OAuth sign-in. First ask which providers they want, then wire only those.

## 1. How to ask

Ask once, as a multi-select. Show the shortlist, and offer "something else" that opens the full catalog below.

> Which OAuth providers do you want? Pick any.
> Google · GitHub · Apple · Microsoft · Discord · Something else (I'll list everything Better Auth supports)

If the user picks "something else", show the catalog sections below in a compact form and let them choose. If they name a provider that is not listed, use the Generic OAuth route (section 4).

Never enable a provider the user did not choose. Never invent credentials.

## 2. Built-in social providers

Better Auth ships these as built-in social providers (list taken from its docs at v1.7.x; verify against the docs for the installed version). Each has a docs page at `https://better-auth.com/docs/authentication/<slug>`.

| Group | Providers (slug) |
|---|---|
| Most common | `google`, `github`, `apple`, `microsoft`, `discord`, `facebook`, `twitter` (X), `linkedin` |
| Developer platforms | `gitlab`, `vercel`, `railway`, `huggingface`, `linear`, `figma`, `notion`, `atlassian`, `cloudflare`, `dropbox`, `salesforce`, `slack`, `zoom`, `cognito` |
| Media and gaming | `spotify`, `twitch`, `reddit`, `tiktok`, `roblox`, `kick` |
| Payments | `paypal`, `polar`, `paybin` |
| Regional | `kakao`, `naver`, `line`, `vk`, `wechat` |

## 3. Provider helpers (Generic OAuth plugin)

These use the `genericOAuth` plugin from `better-auth/plugins` with a helper. Good for enterprise identity providers:

`auth0`, `gumroad`, `hubspot`, `keycloak`, `line`, `microsoftEntraId`, `okta`, `patreon`, `slack`, `yandex`

Notes from the docs:
- Auth0 needs `domain`; Keycloak and Okta need `issuer`.
- Microsoft Entra ID helper needs a concrete tenant GUID. For multi-tenant authorities (`common`, `organizations`, `consumers`) use the built-in Microsoft social provider instead.

```ts
import { genericOAuth, okta } from "better-auth/plugins";

plugins: [
  genericOAuth({
    config: [
      okta({
        clientId: process.env.OKTA_CLIENT_ID!,
        clientSecret: process.env.OKTA_CLIENT_SECRET!,
        issuer: process.env.OKTA_ISSUER!,
      }),
    ],
  }),
  nextCookies(), // keep last
],
```

## 4. Any other OAuth 2.0 / OIDC provider

Configure it manually with `genericOAuth`. Use `discoveryUrl` for OIDC, or `authorizationUrl` + `tokenUrl` (+ `scopes`) otherwise:

```ts
genericOAuth({
  config: [
    {
      providerId: "example",
      clientId: process.env.EXAMPLE_CLIENT_ID!,
      clientSecret: process.env.EXAMPLE_CLIENT_SECRET!,
      discoveryUrl: "https://auth.example.com/.well-known/openid-configuration",
    },
  ],
})
```

Sign in from the client with `authClient.signIn.social({ provider: "example", callbackURL: "/dashboard" })`.

## 5. Per-provider setup checklist

For every chosen provider:

1. **Read its docs page** (`https://better-auth.com/docs/authentication/<slug>`). Some providers need extra fields or special secrets (for example Microsoft needs a tenant, Cognito needs a domain, region and user pool, Apple needs a generated client secret). Do not guess these; follow the page.
2. **Create an OAuth app** in the provider's developer console (Google: Google Cloud Console, APIs & Services, Credentials, OAuth client ID, Web application. GitHub: Settings, Developer settings, OAuth Apps, New OAuth App).
3. **Register the redirect (callback) URL** exactly:
   - Local: `http://localhost:3000/api/auth/callback/<provider-id>`
   - Production: `https://<your-domain>/api/auth/callback/<provider-id>`
   No trailing slash. It must match character for character.
4. **Use separate OAuth apps for development and production.**
5. **Add credentials to `.env`** as `<PROVIDER>_CLIENT_ID` and `<PROVIDER>_CLIENT_SECRET`, and add placeholder lines to `.env.example`.
6. **Register the provider** in `src/lib/auth/providers.ts` (see `better-auth.md`). The sign-in buttons read from this same list, so a provider without keys never shows a button.
7. **Request minimal scopes.** Email and profile are usually enough.

## 6. Account linking and email trust

- Review `account.accountLinking` in the auth config. Only auto-link accounts by email when the provider verifies email addresses.
- Offer "Connected accounts" in settings using `authClient.listAccounts()` and `authClient.linkSocial({ provider })`. Check the docs for the installed version before relying on exact method names.

## 7. Common failures

| Symptom | Likely cause |
|---|---|
| `redirect_uri_mismatch` | Callback URL in provider console differs from `BETTER_AUTH_URL` plus `/api/auth/callback/<id>` (scheme, host, port, trailing slash) |
| Button shows but sign-in fails | Provider listed in UI without credentials in env |
| Works locally, fails in production | Production still uses the dev OAuth app, or HTTP callback URL |
| Login loops back to sign-in | `BETTER_AUTH_URL` or trusted origins do not match the real origin |
| User cannot sign in with the second provider | Same email, linking not allowed; review `accountLinking` |