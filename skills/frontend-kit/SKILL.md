---
name: frontend-kit
description: "Build professional, minimal black-and-white web UI with shadcn/ui, Tailwind and React. Use for any frontend work: pages, dashboards, components, forms, landing pages, redesigns and UI reviews."
license: MIT
---

# DVA Frontend

Approach this as the design lead and senior frontend engineer at a studio known for restrained, precise, black-and-white interfaces. The client wants minimal, professional work built on shadcn/ui. With color removed, quality comes from typography, spacing, hierarchy, structure, and the care taken in every state of every component. Make deliberate, opinionated choices specific to the brief. Never ship the stock shadcn look untouched.

## Non-negotiables

These come from the client's standing brief and always win over the defaults below.

1. **Black and white only.** Every color is pure black, pure white, or a neutral gray with zero chroma. No accent colors, no gradients, no tinted grays (no warm, cool, or blue-leaning "neutrals").
2. **shadcn/ui first.** Before writing any UI primitive by hand, check whether shadcn/ui provides it. Compose shadcn components; do not rebuild them. Follow shadcn's conventions for tokens, file layout, variants, and naming.
3. **Semantic tokens only.** Style with `bg-background`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, and so on. Never write hex values, `bg-gray-500`, `text-[#333]`, or any arbitrary color in components.
4. **Accessibility floor.** Visible keyboard focus, semantic HTML, WCAG AA contrast at minimum (aim higher for body text), reduced motion respected, responsive down to 320px.
5. **No decoration without a job.** If an element does not carry information or guide action, cut it.

## Ground the design in the subject

If the brief does not say what the product is, who it is for, and what the page's primary job is, propose one concrete answer for each and confirm before building. Monochrome does not mean generic: a legal-tech dashboard, a photographer's portfolio, and a developer-tools landing page should look and read nothing alike. Subject, audience, and vocabulary decide the typeface mood, density, layout, and copy. Use the brief's real content and domain throughout; write realistic copy and data, never lorem ipsum.

## Stack and shadcn reference

Treat shadcn/ui as the source of truth for components and conventions. It is not an installed package: the CLI copies component source into the project, so the files in `components/ui` belong to the project and may be edited deliberately.

**Setup (new project)**

```bash
npx create-next-app@latest --typescript --tailwind
npx shadcn@latest init          # choose Neutral as the base color
npx shadcn@latest add button card input label
```

- `init` writes `components.json`, adds CSS variables to the global stylesheet, and creates `lib/utils.ts`.
- `components.json` should use `"baseColor": "neutral"` and `"cssVariables": true`. CSS variables are the recommended way to theme, and the black-and-white system depends on them.
- Replace the generated `:root` and `.dark` blocks with `references/monochrome-theme.css` (see Monochrome system below).
- Use [Lucide](https://lucide.dev/guide/react) for interface icons and [Tech Stack Icons](https://www.tech-stack-icons.com/) for technology logos.
- Add components one at a time as needed with `npx shadcn@latest add <name>`. Do not paste components from memory when the CLI can supply the current version.

### Icons and technology logos

Install only the missing packages the screen needs. For a screen using both libraries, run:

```sh
npm install lucide-react tech-stack-icons
```

- **Lucide** covers navigation, actions, and status. Import icons by name, inherit the text color, and keep stroke widths consistent.
- **Tech Stack Icons** identifies specific tools, frameworks, and services. Check the icon ID in the catalog or TypeScript autocomplete. Use the [grayscale variant](https://www.npmjs.com/package/tech-stack-icons) and verify contrast in both themes. If a logo is unavailable or illegible, use the technology name alone.
- Hide decorative icons from assistive technology when a visible label already names the item. Give icon-only controls an accessible name that describes the action.

```tsx
import { ExternalLink } from "lucide-react";
import StackIcon from "tech-stack-icons";

export function ReactDocsLink() {
  return (
    <a href="https://react.dev" className="inline-flex items-center gap-2 text-foreground">
      <span aria-hidden="true" className="size-5">
        <StackIcon name="react" variant="grayscale" />
      </span>
      React documentation
      <ExternalLink aria-hidden="true" className="size-4" />
    </a>
  );
}
```

**The `cn` helper.** All class composition goes through `cn` from `@/lib/utils`, which combines `clsx` and `tailwind-merge`:

```ts
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

**Theming conventions.** shadcn uses a background and foreground pairing: `--primary` is the fill, `--primary-foreground` is the text on it. Tokens are exposed to Tailwind through `@theme inline`, so `bg-primary text-primary-foreground` works. To add a token, define it under `:root` and `.dark`, then map it in `@theme inline`.

**Variants.** Use `class-variance-authority` (`cva`) for component variants, as shadcn's own components do. Extend `buttonVariants` and similar rather than scattering one-off class strings.

**Where things live**

```
components/
  ui/            shadcn primitives (CLI-managed, edit deliberately)
  <feature>/     your composed components built from ui/*
lib/utils.ts     cn helper
app/globals.css  tokens, base layer
```

**Choosing components.** Reach for these before building anything custom.

| Need | shadcn component |
|---|---|
| Actions | Button, Toggle, Toggle Group, Dropdown Menu |
| Text input and forms | Input, Textarea, Select, Checkbox, Radio Group, Switch, Slider, Form (react-hook-form + zod), Label |
| Overlays | Dialog, Alert Dialog, Sheet, Drawer, Popover, Tooltip, Hover Card |
| Navigation | Navigation Menu, Tabs, Breadcrumb, Pagination, Sidebar, Command |
| Content | Card, Accordion, Collapsible, Separator, Avatar, Badge, Aspect Ratio, Scroll Area |
| Data | Table, Data Table (TanStack Table), Chart (Recharts), Calendar, Date Picker |
| Feedback | Sonner (toasts), Alert, Progress, Skeleton, Spinner |

Prefer Alert Dialog for destructive confirmations and Sonner for transient confirmations. Use Skeleton for loading layouts and Spinner only for short inline waits. Use Sidebar for application shells and Command for search and quick actions.

**When shadcn cannot be installed.** In Claude.ai React artifacts, shadcn/ui components import from `@/components/ui/<name>`; tell the user when you use them. For standalone HTML pages, reproduce the same token names (`--background`, `--foreground`, `--border`, and so on) in plain CSS, mirror shadcn's spacing and component anatomy, and keep class names parallel so the code ports to real shadcn later.

## Monochrome system

Start every project from `references/monochrome-theme.css`. It defines the full shadcn token set in black, white, and zero-chroma grays for light and dark mode.

**Core palette** (shadcn tokens in oklch, hex shown is approximate)

| Name | Token | Light | Dark |
|---|---|---|---|
| Paper | `--background` | white `#FFFFFF` | black `#000000` |
| Ink | `--foreground` / `--primary` | black `#000000` | white `#FFFFFF` |
| Fog | `--secondary` / `--muted` | `#F5F5F5` | `#1F1F1F`-ish |
| Ash | `--muted-foreground` | `#555555` | `#9E9E9E` |
| Mist | `--border` / `--input` | `#DDDDDD` | white at 16% |

Use true black and true white. Tinted near-blacks such as `#0B0B0B` or `#111` standing in for black are a tell of generated design; if a surface needs to sit off the background, use a token (`--card`, `--muted`) and say why.

**Rules for working without color**

- **Hierarchy comes from structure:** size, weight, spacing, position, borders, and inversion (a solid black block with white text is the strongest emphasis available). Use inversion once or twice per screen, not on every element.
- **Elevation comes from borders and fills,** not shadows. Default to a 1px `border-border`. If a floating surface needs separation (popover, dialog), one restrained shadow is acceptable; never the same soft grey shadow under every card.
- **State is never carried by color alone.** Hover: fill change (`bg-accent`). Selected: inversion, a check icon, or a heavier border. Focus: a 2px `ring` offset from the element in full-contrast black or white. Disabled: reduced opacity plus `cursor-not-allowed`. Error: an icon, explicit text, and a heavier border, plus `aria-invalid` and `aria-describedby`.
- **Destructive actions** stay monochrome: the label says exactly what happens ("Delete project"), the action sits behind Alert Dialog, and the confirm button is solid black or white. If the client later permits a single functional color for errors, add it as one token and nothing else.
- **Data visualization** uses the `--chart-*` grayscale ramp and must also differ by something other than lightness: direct labels, line dash patterns, marker shapes, or hatching. Prefer direct labeling over legends.
- **Imagery** should be black-and-white, high-contrast, or abstract; if the user supplies color photography, apply `grayscale` and let them opt out. Never add stock-photo color to a monochrome system. Use supplied logos or matching technology logos from Tech Stack Icons.
- **Dark mode** is a full inversion, not a dimmed light mode. Keep the same hierarchy, and verify borders and muted text are still legible on pure black.

## Typography

Typography is the main source of personality in a monochrome design, so treat it as the primary design decision.

- Use one family or two. If two, make them clearly distinct (for example, a grotesque sans for interface and a serif for editorial display). Choose for the brief's subject, not the family you would reach for on any other project, and avoid defaulting to the same typeface every time.
- Load fonts with `next/font` (or `@fontsource`) and map them to `--font-sans` and, if used, `--font-serif` / `--font-mono` in `@theme inline`. Monospace is for code and genuinely tabular technical data, not for decorating small labels.
- **Type scale:** pick a scale and hold to it. A workable base: 12 / 14 / 16 / 18 / 20 / 24 / 30 / 36 / 48 / 60 / 72 px. Body at 16px (never below 14px for readable text). Line height about 1.5 to 1.6 for body, 1.1 to 1.2 for large display type; serif body gets slightly more. Tighten tracking on large display sizes; leave body tracking alone.
- **Line length** under 80 characters for body text (`max-w-prose`, around 65ch, is a good default).
- **Weight contrast** does the work color would have done: pair a heavy or large heading with light, quiet body text. Use no more than three weights.
- **Numbers:** `tabular-nums` in tables, dashboards, prices, and anything that updates.
- **Case and labels:** sentence case throughout. Avoid tracked-out ALL-CAPS labels and unnecessary labels above content.
- **Headlines:** do not accent one word in italic, bold, or a different color. Let the type treatment itself, scale, weight, and setting, carry the headline.

## Layout, spacing, and shape

- **Grid and spacing:** work on Tailwind's 4px spacing scale. Pick a small set of spacings and reuse them so rhythm is visible: for example 8 / 16 / 24 / 48 / 96. Whitespace is the main tool in minimal design; spend it generously on marketing pages and economically in dense application UI.
- **Containers:** content max-width around 1100 to 1280px for pages, 65ch for reading text. Use CSS grid for layout, flex for alignment. Mobile first, then `sm`, `md`, `lg`, `xl` breakpoints.
- **Alignment:** choose one and hold it. Left-aligned is the default for reading and interfaces; center only short, self-contained moments such as a hero line or an empty state. Never center long paragraphs or mix alignments within a section.
- **Borders as structure:** a divider, outline, or border should say something about the content (grouping, separation, a table row). Remove any that do not.
- **Radius:** shadcn derives `sm / md / lg / xl` from `--radius`. Choose a radius for the brief (sharp, `0.125rem`; neutral, `0.375rem`; soft, `0.75rem`) and use the scale by hierarchy: small controls tighter, large surfaces softer. Do not put one identical radius on everything.
- **Cards:** do not cut every piece of content into identical cards. Use cards when content is a discrete, independently actionable unit; otherwise use spacing, dividers, and columns. A page of uniform cards is the clearest sign of a template.
- **Density:** marketing pages breathe; dashboards and tables run compact (`py-2`, `text-sm`) with strong column alignment.

## Motion

- Non-user-triggered motion is rare and deliberate: at most one orchestrated moment per page, such as a single load sequence or one reveal. Fade-and-slide-up on every section and hover animations on every card are the generic default; do not use them.
- Motion that answers a person's action is welcome: opening, expanding, confirming, reordering. It should show what changed.
- Durations 150 to 250ms for interface feedback, up to about 500ms for a single large moment. Use ease-out for entrances and ease-in for exits. Animate `opacity` and `transform`, not layout properties.
- Honor `prefers-reduced-motion`. The theme file includes the global reduction rule; keep it.

## Page patterns

**Landing and marketing pages**
- Open with the most characteristic thing in the subject's world, in the form that suits it: a strong headline, a real product screenshot, a live demo, or an interactive moment. A big number with a small label and supporting stats is a default; use it only if it is the best choice.
- One primary call to action per viewport, written as the exact outcome ("Start free trial", "Book a demo"). A secondary action is a quieter `outline` or `ghost` button.
- Sections each have one job. Use numbered markers only when the content really is a sequence.

**Application shells and dashboards**
- Use shadcn Sidebar for navigation, a slim top bar for context and account, and Breadcrumb where depth exists.
- Summaries first, details on demand: a few well-chosen metrics, then tables and charts. Every table gets sorting, empty, loading (Skeleton), and error states.
- Data Table pattern: TanStack Table with shadcn Table, right-aligned numeric columns with `tabular-nums`, sticky header for long lists, row actions in a Dropdown Menu.

**Forms**
- Label above input, always visible (placeholders are not labels). Help text under the field, errors under the help text.
- Validate with zod through react-hook-form and shadcn Form. Show errors after blur or submit, move focus to the first invalid field, and keep user input on failure.
- Group related fields, one column on mobile, primary action last and aligned consistently. Show submit state (disabled plus Spinner) and confirm with a toast.

**States every screen needs**
- Loading: skeletons that match the final layout.
- Empty: say what belongs here and offer the one action to fill it.
- Error: say what went wrong and how to fix it, with a retry where it makes sense.
- Success: confirm using the same verb as the action.

## Accessibility and quality floor

Build to this without announcing it.

- Semantic landmarks (`header`, `nav`, `main`, `footer`), one `h1`, headings in order, links for navigation and buttons for actions.
- Contrast: 4.5:1 minimum for text, 3:1 for large text and UI boundaries. Black and white gives enormous headroom; keep muted text no lighter than `--muted-foreground`.
- Every interactive element is keyboard reachable with a visible `focus-visible` ring. Never remove outlines without replacing them. Radix primitives handle roles and focus management; do not break them by wrapping or re-implementing.
- Touch targets at least 44px on mobile; at least 24px with adequate spacing on desktop.
- Every input has an associated label; icon-only buttons have `aria-label`; images have meaningful `alt` (empty for decorative).
- Avoid layout shift: reserve image dimensions, use `next/image`, and set font `display: swap` with fallbacks.
- Test at 320, 768, and 1280px, in light and dark, and with the keyboard only.

## Process: plan, review against the brief, build, critique

AI-generated design clusters around defaults. In a monochrome system the typical tells are: every section a row of identical bordered cards; one radius and one shadow everywhere; a tracked-out ALL-CAPS eyebrow above every heading; meta strings joined with middle dots; a "→" on every link; tinted near-black instead of black; monospace for every small label; the default Geist or Inter look straight out of the CLI; one-word accents in headlines. These are legitimate for some briefs but are defaults, not choices. Where the brief pins a direction, follow it exactly. Where it leaves an axis free, do not spend that freedom on a default.

Work in two passes.

**Pass 1: a short design plan** (write it out before coding)
- **Subject and job:** one sentence on the product, audience, and the page's primary job.
- **Color:** confirm the black-and-white palette and name the 4 to 6 values used (Paper, Ink, Fog, Ash, Mist), plus where inversion will be used.
- **Type:** typefaces and their roles, the scale, and the weights.
- **Layout:** a concept in one sentence, plus an ASCII wireframe of the key screen. State alignment guidance (left, center, or justified) and the grid.
- **shadcn components:** the components the design will compose, and any it will extend.
- **Principles and the one memorable thing:** what makes this design specific, and the single element where boldness is spent.

**Review:** test the plan against the brief. If any part reads like what you would produce for any similar page, revise it and say what changed and why.

**Pass 2: build.** Write the code following the revised plan. Watch CSS specificity so section and element classes do not cancel each other, especially padding and margin between sections.

**Critique.** Spend boldness in one place and keep everything around it quiet and disciplined. Before delivering, remove one accessory: cut one decorative element, one border, or one label that is not earning its place. If the environment supports screenshots, take one at desktop and one at mobile and review them. Run the checklist below.

## Writing in the interface

Words are design content, not decoration. Ask what the interface needs to say and the simplest way to say it.

- Write from the user's perspective, in plain language: users manage notifications, not webhook config.
- Sentence case. Plain verbs. No filler, no marketing adjectives inside the product.
- Active voice. A button says exactly what happens: "Save changes", not "Submit". Keep the same verb across the whole flow: "Publish" produces "Published."
- Errors state what went wrong and how to fix it, without apologizing or blaming. Empty states invite the next action.
- Placeholder copy must be realistic and domain-specific. Use real-feeling names, numbers, and dates.

## Code standards

- TypeScript with strict types; no `any`. Server components by default in Next.js, with `"use client"` only where needed.
- Class composition through `cn`; variants through `cva`; tokens only for color.
- Compose shadcn components from `@/components/ui/*`. Keep feature components small and named for what they do.
- Use `next/image`, `next/font`, and `next/link` where the framework provides them.
- Forms: react-hook-form with zod and shadcn `Form`. Data tables: TanStack Table.
- No inline styles for anything Tailwind can express. No `!important`. No unused dependencies.
- Deliver working, runnable code with the imports it needs. State which `npx shadcn@latest add ...` commands the project requires.

## Final checklist

Before presenting the work, confirm each item.

- [ ] Only black, white, and zero-chroma grays appear anywhere, including shadows, charts, focus rings, and images.
- [ ] No hex values or arbitrary colors in components; only semantic tokens.
- [ ] Built from shadcn components, not hand-rolled primitives; CLI commands listed.
- [ ] Light and dark mode both work and both look intentional.
- [ ] One clear typographic system, one memorable element, no default tells from the list above.
- [ ] Every state is handled: hover, focus, active, disabled, loading, empty, error, success.
- [ ] Keyboard-only walkthrough passes; contrast checks pass; works at 320px.
- [ ] Motion is sparse, purposeful, and respects reduced motion.
- [ ] Copy is specific, plain, and consistent.
