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
npm install zustand
```

## Store: `stores/ui-store.ts`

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

## Provider and hook: `stores/ui-store-provider.tsx`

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

## Authentication store in `stores/use-auth-store.ts`

Use one store per mounted form. Pass form data directly to the action. Only pending status and error messages live in Zustand. Keep the sign-up password limits in sync with [Better Auth](better-auth.md). Sign-in checks presence so older passwords still reach the server. Better Auth validates credentials and enforces password policy on the server.

```ts
"use client";

import { useState } from "react";
import { create } from "zustand";
import { authClient } from "@/lib/auth-client";

type Errors = Partial<Record<"name" | "email" | "password" | "confirmPassword" | "form", string>>;
interface AuthState {
  isAuthenticating: boolean;
  errors: Errors;
  googleSignIn: () => Promise<void>;
  facebookSignIn: () => Promise<void>;
  signIn: (form: FormData) => Promise<void>;
  signUp: (form: FormData) => Promise<void>;
}

function createAuthStore() {
  return create<AuthState>((set, get) => {
    async function run(request: () => Promise<{ error: unknown }>, message: string) {
      if (get().isAuthenticating) return;
      set({ isAuthenticating: true, errors: {} });
      try {
        const { error } = await request();
        if (error) set({ errors: { form: message } });
      } catch {
        set({ errors: { form: "Could not reach the server. Try again." } });
      } finally {
        set({ isAuthenticating: false });
      }
    }

    const callbackURL = "/dashboard";
    function social(provider: "google" | "facebook") {
      return run(() => authClient.signIn.social({ provider, callbackURL }),
        "Could not start social sign-in. Try again.");
    }

    async function credentials(form: FormData, registering: boolean) {
      if (get().isAuthenticating) return;
      function read(key: string) {
        const value = form.get(key);
        return typeof value === "string" ? value : "";
      }
      const name = read("name").trim();
      const email = read("email").trim();
      const password = read("password");
      const errors: Errors = {};
      if (registering && !name) errors.name = "Enter your name.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.email = "Enter a valid email address.";
      }
      if (!password) errors.password = "Enter your password.";
      else if (registering && (password.length < 8 || password.length > 128)) {
        errors.password = "Use 8 to 128 characters.";
      }
      if (registering && read("confirmPassword") !== password) {
        errors.confirmPassword = "Passwords must match.";
      }
      if (Object.keys(errors).length) {
        set({ errors });
        return;
      }
      if (registering) {
        await run(() => authClient.signUp.email({ name, email, password, callbackURL }),
          "Could not create your account. Check your details and try again.");
      } else {
        await run(() => authClient.signIn.email({ email, password, callbackURL }),
          "Sign-in failed. Check your email and password and try again.");
      }
    }

    return {
      isAuthenticating: false,
      errors: {},
      googleSignIn: () => social("google"),
      facebookSignIn: () => social("facebook"),
      signIn: (form) => credentials(form, false),
      signUp: (form) => credentials(form, true),
    };
  });
}

export function useAuthStore() {
  const [useStore] = useState(createAuthStore);
  return useStore();
}
```

## Form example in `components/auth/auth-form.tsx`

Render one form per page. This example uses native controls to show the event wiring. Apply the project's shadcn components when building the UI. For OAuth-only projects, omit the credential fields and submit button.

```tsx
"use client";

import { useAuthStore } from "@/stores/use-auth-store";

export function AuthForm({ mode, providers }: {
  mode: "sign-in" | "sign-up";
  providers: { id: string; label: string }[];
}) {
  const auth = useAuthStore();
  const signup = mode === "sign-up";
  const fields = [
    { name: "name", label: "Name", type: "text", autoComplete: "name" },
    { name: "email", label: "Email", type: "email", autoComplete: "email" },
    { name: "password", label: "Password", type: "password",
      autoComplete: signup ? "new-password" : "current-password" },
    { name: "confirmPassword", label: "Confirm password", type: "password", autoComplete: "new-password" },
  ] as const;
  return (
    <form method="post" noValidate onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      void (signup ? auth.signUp(data) : auth.signIn(data));
    }}>
      <fieldset disabled={auth.isAuthenticating}>
        {fields.map(({ name, label, ...input }) => {
          if (!signup && (name === "name" || name === "confirmPassword")) return null;
          const error = auth.errors[name];
          return (
            <div key={name}>
              <label htmlFor={name}>{label}</label>
              <input {...input} id={name} name={name} required
                aria-invalid={!!error} aria-describedby={error ? name + "-error" : undefined} />
              {error && <p role="alert" id={name + "-error"}>{error}</p>}
            </div>
          );
        })}
        {auth.errors.form && <p role="alert">{auth.errors.form}</p>}
        <button type="submit">
          {auth.isAuthenticating ? "Please wait…" : signup ? "Create account" : "Sign in"}
        </button>
        {providers.map(({ id, label }) => {
          const action = id === "google" ? auth.googleSignIn :
            id === "facebook" ? auth.facebookSignIn : null;
          return action && <button key={id} type="button" onClick={action}>Continue with {label}</button>;
        })}
      </fieldset>
    </form>
  );
}
```

Test blank names, malformed email, missing passwords, 7 and 129 character sign-up passwords, mismatched confirmation, invalid credentials, network failure, and repeated clicks. Verify that failed requests release the pending state. Check successful redirects with each enabled provider.
