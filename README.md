# DVA Skills

Two skills for coding agents that build React interfaces and Next.js applications.

| Choose | When you want to |
| --- | --- |
| [frontend-kit](skills/frontend-kit/SKILL.md) | Design, build, or review a black-and-white interface with React, Tailwind CSS, and shadcn/ui. |
| [fullstack-kit](skills/fullstack-kit/SKILL.md) | Set up a Next.js app with authentication, PostgreSQL, and a protected dashboard. |

## Install with npx

Run one of these [Skills CLI](https://github.com/vercel-labs/skills) commands from your project directory. Follow the prompts to choose your coding agent.

**Install all available skills**

```sh
npx skills add daveancheta/skills --skill "*"
```

**Install only fullstack-kit**

```sh
npx skills add daveancheta/skills --skill fullstack-kit
```

**Install only frontend-kit**

```sh
npx skills add daveancheta/skills --skill frontend-kit
```

Once installed, paste one of the example prompts below into your agent chat.

## Download the whole repository

Open the project you want to work on in your coding agent. If the agent can read local files, you can use either skill directly from a checkout.

1. Clone this repository once in a directory of your choice.

   ```sh
   git clone https://github.com/daveancheta/skills.git dva-skills
   ```

2. Give your agent the path to the skill. Replace the sample path below with your checkout location.

   > Read C:/projects/dva-skills/skills/frontend-kit/SKILL.md and follow it in my current project. Build a sign-in form for a photographer’s client gallery. Clients should be able to enter their email and request a sign-in link.

3. If your agent can only read the current project, copy the entire skill folder into the project and use its new path. Keep the `references/` folder alongside `SKILL.md`.

If your agent already has the skills installed, use the prompts below directly. Paste them into the agent chat.

## frontend-kit

Describe the product, who uses it, and the main action they should take. For an existing screen, include its route or file path and say whether you want a review or code changes.

**Build a dashboard**

> Use frontend-kit to build an invoice dashboard for freelancers. Make overdue invoices easy to find. Include a sortable table, a status filter, and a way to create an invoice. Use sample data and cover loading, empty, and error states.

**Review an existing screen**

> Use frontend-kit to review the checkout form at /checkout. Check keyboard navigation, field errors, and readability in light and dark mode at 320px, 768px, and 1280px. Report issues in priority order without editing files.

For builds, the skill starts with a design plan and wireframe. It uses a [monochrome theme](skills/frontend-kit/references/monochrome-theme.css) with black, white, and neutral grays.

## fullstack-kit

Tell the agent whether the project is new or existing, then specify your preferences. The skill asks about missing choices before building.

| Decision | Options |
| --- | --- |
| PostgreSQL host | Neon or Supabase |
| Sign-in | Email and password, OAuth, or both |
| OAuth providers | Google, GitHub, Apple, Microsoft, Discord, or another [supported provider](skills/fullstack-kit/references/oauth-providers.md) |
| Email features | Email verification and password reset require an email service |

**Start a new app**

> Use fullstack-kit to create a Next.js invoice tracker for freelancers. Use Neon and GitHub OAuth only. Each freelancer should be able to create, view, edit, and delete their own invoices. Show overdue totals on the dashboard.

The skill uses [Better Auth](skills/fullstack-kit/references/better-auth.md) for sign-in, [Drizzle](skills/fullstack-kit/references/database.md) for database access and migrations, and [Zustand](skills/fullstack-kit/references/zustand.md) for client UI state.

For local setup, copy the generated app’s `.env.example` to `.env.local` and fill in the credentials there. Keep real secrets out of chat and version control. Follow the app’s setup instructions for OAuth callbacks, migrations, and startup. Check which sign-in and database tests the agent could run with the available credentials.

## Use both skills together

Name both skills explicitly when you want the full application and the monochrome design system.

> Use fullstack-kit for the app and frontend-kit for the UI. Extend my existing Next.js project with a booking dashboard for independent tutors. Use Supabase and Google OAuth only. Let tutors manage their own bookings and make today’s next lesson easy to find on mobile.

## Availability

The plugin manifests also list `agentic-kit`. This checkout has no `skills/agentic-kit/SKILL.md`, so only the two kits above are available here.
