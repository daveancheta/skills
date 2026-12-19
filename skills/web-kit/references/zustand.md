# Zustand state management (Next.js App Router)

## What belongs in Zustand

| Put in Zustand | Keep elsewhere |
|---|---|
| Client UI state shared across components: command palette, dialogs, multi-step wizard progress, table filters, view preferences, optimistic UI | Server data: fetch in server components and pass down |
| Draft state that must survive navigation | Auth session: use `getSession()` on the server and `authClient.useSession()` on the client |
| Form values, field errors, and pending status in a store scoped to each form | Keep passwords and verification codes in native inputs and read them from `FormData` on submit |
| | shadcn Sidebar open state: use its own `SidebarProvider`; do not duplicate it |

If state can be derived from props, the URL, or the server, do not store it.

## Why a store factory

A module-level `create()` store is a singleton. On the server, a singleton is shared between requests and users. In the App Router, create one store per provider instance instead.

```bash
pnpm add zustand
```

## Store: `src/stores/ui-store.ts`

```ts
import { createStore } from "zustand/vanilla";

export type UIState = {
  commandOpen: boolean;
  projectFilter: string;
};

export type UIActions = {
  toggleCommand: () => void;
  setProjectFilter: (value: string) => void;
  reset: () => void;
};

export type UIStore = UIState & UIActions;

export const defaultUIState: UIState = {
  commandOpen: false,
  projectFilter: "",
};

export const createUIStore = (initial: UIState = defaultUIState) =>
  createStore<UIStore>()((set) => ({
    ...initial,
    toggleCommand: () => set((s) => ({ commandOpen: !s.commandOpen })),
    setProjectFilter: (projectFilter) => set({ projectFilter }),
    reset: () => set(initial),
  }));
```

## Provider and hook: `src/stores/ui-store-provider.tsx`

```tsx
"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useStore } from "zustand";
import { createUIStore, type UIStore } from "./ui-store";

type UIStoreApi = ReturnType<typeof createUIStore>;

const UIStoreContext = createContext<UIStoreApi | null>(null);

export function UIStoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() => createUIStore());
  return <UIStoreContext.Provider value={store}>{children}</UIStoreContext.Provider>;
}

export function useUIStore<T>(selector: (state: UIStore) => T): T {
  const store = useContext(UIStoreContext);
  if (!store) throw new Error("useUIStore must be used inside <UIStoreProvider>");
  return useStore(store, selector);
}
```

Mount the provider in the dashboard layout (not the root layout) so state resets when users leave the app area.

## Usage rules

- **Select narrowly.** `useUIStore((s) => s.commandOpen)`, never `useUIStore((s) => s)`.
- **Multiple values in one selector** (Zustand v5): wrap with `useShallow` from `zustand/react/shallow`, otherwise a new object each render causes loops.

```tsx
import { useShallow } from "zustand/react/shallow";

const { projectFilter, setProjectFilter } = useUIStore(
  useShallow((s) => ({ projectFilter: s.projectFilter, setProjectFilter: s.setProjectFilter })),
);
```

- **Actions are verbs, state is nouns.** Keep actions in the store, not scattered in components.
- **One store per concern.** Split by feature (`ui-store`, `wizard-store`), each with its own factory and provider, rather than one global store.
- **Never put secrets, tokens, or the session in a store.**
- **No data fetching inside stores.** Fetch with server components or server actions, then pass results in.

## Persisting preferences (optional)

Persist only small, non-sensitive preferences. Use `persist` with `partialize` and `skipHydration` so server and client markup match, then rehydrate in an effect.

```ts
import { persist } from "zustand/middleware";

createStore<PrefsStore>()(
  persist(
    (set) => ({ density: "comfortable", setDensity: (density) => set({ density }) }),
    { name: "app-prefs", partialize: (s) => ({ density: s.density }), skipHydration: true },
  ),
);
```

```tsx
useEffect(() => { store.persist.rehydrate(); }, [store]);
```

## Testing

Because stores come from a factory, tests create a fresh store per test with `createUIStore()`. No global reset needed.
