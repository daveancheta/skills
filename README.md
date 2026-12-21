# DVA Skills

Two skills for building Next.js web and Windows desktop apps.

| Choose | When you want to |
| --- | --- |
| [desktop-kit](skills/desktop-kit/SKILL.md) | Package a Next.js app for Windows with Tauri 2, NSIS and MSI. |
| [web-kit](skills/web-kit/SKILL.md) | Set up a Next.js app with authentication, PostgreSQL, and a protected dashboard. |

## Install with npx

Run one of these [Skills CLI](https://github.com/vercel-labs/skills) commands from your project directory. Follow the prompts to choose your coding agent.

**Install all available skills**

```sh
npx skills add daveancheta/skills --skill "*"
```

**Install a single kit**

```sh
npx skills add daveancheta/skills --skill web-kit
```

```sh
npx skills add daveancheta/skills --skill desktop-kit
```

Once installed, paste one of the example prompts below into your agent chat.

## Download the whole repository

Open the project you want to work on in your coding agent. If the agent can read local files, you can use either skill directly from a checkout.

1. Clone this repository once in a directory of your choice.

   ```sh
   git clone https://github.com/daveancheta/skills.git dva-skills
   ```

2. Give your agent the path to the skill. Replace the sample path below with your checkout location.

   > Read C:/projects/dva-skills/skills/desktop-kit/SKILL.md and follow it to build a Windows project tracker.

3. If your agent can only read the current project, copy the entire skill folder into the project and use its new path. Keep the `references/` folder alongside `SKILL.md`.

If your agent already has the skills installed, use the prompts below directly. Paste them into the agent chat.

## desktop-kit

> Use desktop-kit to build a Windows project tracker with Neon and email sign-in. Let users manage their own projects and generate NSIS and MSI installers.

The agent sets up Next.js, then installs Tauri 2 and configures the Windows build. Full-stack releases connect to your deployed HTTPS app. Server-free apps can bundle a static export.

Run `npm run tauri dev` locally and `npm run tauri build` to package on Windows. Under `.\src-tauri\target\release\bundle\`, choose either the NSIS setup executable in `nsis\` or the Windows Installer package in `msi\`.

## web-kit

Tell the agent whether the project is new or existing, then specify your preferences. The skill asks about missing choices before building.

| Decision | Options |
| --- | --- |
| PostgreSQL host | Neon or Supabase |
| Sign-in | Email and password, OAuth, or both |
| OAuth providers | Google, GitHub, Apple, Microsoft, Discord, or another [supported provider](skills/web-kit/references/oauth-providers.md) |
| Email features | Email verification and password reset require an email service |

**Start a new app**

> Use web-kit to create a Next.js invoice tracker for freelancers. Use Neon and GitHub OAuth only. Each freelancer should be able to create, view, edit, and delete their own invoices. Show overdue totals on the dashboard.

The skill uses [Better Auth](skills/web-kit/references/better-auth.md) for sign-in, [Drizzle](skills/web-kit/references/database.md) for database access and migrations, and [Zustand](skills/web-kit/references/zustand.md) for client UI state.

For local setup, copy the generated app’s `.env.example` to `.env.local` and fill in the credentials there. Keep real secrets out of chat and version control. Follow the app’s setup instructions for OAuth callbacks, migrations, and startup. Check which sign-in and database tests the agent could run with the available credentials.

## Availability

The plugin manifests also list `agentic-kit`. This checkout has no `skills/agentic-kit/SKILL.md`, so only the two kits above are available here.
