# Waletly — Product & Build Spec

> Single source of truth for the Waletly personal finance app.
> Drop this file in the root of your Antigravity workspace. The agent will read it as context for every task.

---

## 1. Product Overview

Waletly is a personal finance web app for tracking wallets and transactions across multiple currencies. Authenticated users can manage their wallets, log transactions, and see a per-currency balance overview on a dashboard.

**Primary platform:** Desktop web (responsive down to mobile, ~375px min width)
**Audience:** Single-user accounts (one user, multiple wallets)

---

## 2. Tech Stack

| Layer      | Choice                                                                                         |
| ---------- | ---------------------------------------------------------------------------------------------- |
| Framework  | Next.js 16+ (App Router, TypeScript)                                                           |
| Styling    | Tailwind CSS v4 (CSS-first config via `@theme` in `app/globals.css` — no `tailwind.config.ts`) |
| UI library | shadcn/ui for modals, buttons, inputs                                                          |
| Auth       | Firebase Authentication (email/password)                                                       |
| Database   | Cloud Firestore (existing data)                                                                |
| Forms      | react-hook-form + zod for validation                                                           |
| State      | React Context for auth; SWR or TanStack Query for Firestore reads                              |
| Icons      | lucide-react                                                                                   |
| Deployment | Vercel (or Firebase Hosting)                                                                   |

---

## 3. Data Model

Data is stored in **subcollections under each user**: `users/{uid}/wallets/{walletId}` and `users/{uid}/transactions/{txId}`. Ownership is implicit in the path — there is no `userId` field on individual docs.

### `users/{uid}/wallets/{walletId}`

| Field    | Type   | Notes                                            |
| -------- | ------ | ------------------------------------------------ |
| balance  | number | Current balance, in major units                  |
| color    | string | Hex code (e.g. `#3B82F6`) for the card           |
| currency | string | ISO 4217 code (`USD`, `EUR`, `CHF`, ...)         |
| name     | string | User-defined name                                |
| type     | string | `cash` / `bank` / `credit` / `savings` / `other` |

### `users/{uid}/transactions/{txId}`

| Field    | Type      | Notes                                              |
| -------- | --------- | -------------------------------------------------- |
| amount   | number    | Positive number; sign is derived from `type`       |
| category | string    | `groceries`, `salary`, `rent`, etc.                |
| currency | string    | ISO 4217 code                                      |
| date     | timestamp | When the transaction occurred                      |
| note     | string    | Free-form description (optional)                   |
| type     | string    | `income` / `expense` / `transfer`                  |
| walletId | string    | ID of a doc in this user's `wallets` subcollection |

### Firestore security rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/wallets/{walletId} {
      allow read, write: if request.auth != null
        && request.auth.uid == userId;
    }
    match /users/{userId}/transactions/{txId} {
      allow read, write: if request.auth != null
        && request.auth.uid == userId;
    }
  }
}
```

---

## 4. Routes & Navigation

| Route                           | Auth required | Purpose                          |
| ------------------------------- | ------------- | -------------------------------- |
| `/login`                        | No            | Sign in                          |
| `/register`                     | No            | Create account                   |
| `/` → redirects to `/dashboard` | —             | Root redirect                    |
| `/dashboard`                    | Yes           | Totals by currency + wallet list |
| `/wallets`                      | Yes           | All wallets, add new             |
| `/transactions`                 | Yes           | All transactions, add new        |
| `/wallets/[walletId]`           | Yes           | Single wallet's transactions     |

**Layout:** A persistent sidebar (desktop) / bottom tab bar (mobile) with Dashboard, Transactions, Wallets, plus a top bar with the user email and a sign-out button. Unauthenticated users get redirected to `/login`.

---

## 5. User Flows

1. **First visit:** redirected to `/login`. Can switch to `/register` to create an account. On success → `/dashboard`.
2. **Dashboard:** see total balance per currency (e.g. "USD: $4,210.50 • EUR: €1,180.00"). Below: cards for each wallet. Click a wallet card → `/wallets/[walletId]`.
3. **Wallets page:** list of all wallets + "Add wallet" button → opens modal with form (name, type, currency, starting balance, color). Saving creates a Firestore doc.
4. **Transactions page:** list of all transactions, newest first, with wallet name, amount (colored by type), category, date. "Add transaction" button → opens modal with form (wallet, type, amount, category, date, note). Saving creates a doc and updates the wallet's `balance`.
5. **Wallet detail page:** same as transactions page but filtered to one wallet.

---

## 6. Design System

The design system is documented in **`DESIGN.md`** at the project root. That file is the source of truth for tokens (color, typography, spacing, radius), component recipes, do's & don'ts, and responsive behavior.

### 6.1 Product-UI adaptations (filling DESIGN.md's gaps)

`DESIGN.md` covers Coinbase's marketing surfaces. Waletly's authenticated app reuses the same tokens but needs a few patterns that aren't documented there. These rules sit on top of `DESIGN.md`:

- **App shell / sidebar nav:** derive from `top-nav-light`. Background `{colors.canvas}`, links in `{typography.nav-link}`, a single `{colors.hairline}` 1px border on the right edge. Active route shows the link in `{colors.ink}` with a 2px `{colors.primary}` left-edge indicator; inactive in `{colors.body}`. The sign-out control sits at the bottom in `{typography.body-sm}` `{colors.body}`.

- **Modals:** background `{colors.surface-card}`, `{rounded.xl}` (24px), 1px `{colors.hairline}` border, single soft-drop shadow (`0 4px 12px rgba(0,0,0,0.04)`), 32px internal padding, max-width 480px. Backdrop is `rgba(0,0,0,0.40)` with a 4px backdrop-blur. Title in `{typography.title-lg}`, body in `{typography.body-md}`, primary CTA = `button-primary`, secondary = `button-secondary-light`.

- **Wallet card:** adapt `feature-card`. `{colors.surface-card}` background, 1px `{colors.hairline}` border, `{rounded.xl}`, 32px padding. Top edge carries a 4px-tall stripe in the wallet's user-chosen color, clipped to the card's top-corner radius. Layout inside: wallet name in `{typography.title-md}`, type label in `{typography.caption}` `{colors.muted}`, currency code as a `badge-pill` chip in the top-right, balance as the primary visual in `{typography.number-display}` scaled up to 28px. Hover applies the single soft-drop shadow tier.

- **Transaction row:** apply `asset-row` directly. 32px `asset-icon-circular` plate on the left, tinted with the source wallet's color at 16% opacity (icon glyph in the wallet's full color). Stacked text: category in `{typography.body-md}` `{colors.ink}` over note in `{typography.caption}` `{colors.body}`. Wallet name as a `badge-pill` in the middle column. Date on the right in `{typography.caption}` `{colors.muted}`. Amount in `{typography.number-display}` right-aligned, prefixed with `+` (income) or `–` (expense), colored `{colors.semantic-up}` or `{colors.semantic-down}`. **Color is on the number only — never a row background fill.** Rows grouped by date with `{typography.caption-strong}` `{colors.muted}` section labels (TODAY, YESTERDAY, THIS WEEK, EARLIER), 1px `{colors.hairline-soft}` divider between rows.

- **Total-balance cards (Dashboard):** one card per currency. `{colors.surface-card}` background, 1px `{colors.hairline}` border, `{rounded.xl}`, 32px padding. Currency code in `{typography.caption-strong}` `{colors.muted}` above the value. Value in `{typography.display-md}` (44px) — this is one of the few places display type is used inside the app, justified by the financial-overview role.

- **Empty states:** centered panel on `{colors.surface-soft}`, `{rounded.xl}`, 48px padding. Heading in `{typography.title-lg}`, supporting copy in `{typography.body-md}` `{colors.body}`, single `button-primary` CTA. No illustrations.

- **Auth screens (`/login`, `/register`):** centered `feature-card` on a `{colors.surface-soft}` page. Max-width 420px. App wordmark at the top in `{typography.title-md}`. Fields use `text-input`. Primary CTA is `button-primary` full-width. Footer link uses `button-tertiary-text`.

- **Branding:** **do not use the Coinbase wordmark, the Coinbase blue brand glyphs, or any Coinbase illustration.** Waletly is its own product; only the token system from DESIGN.md is reused. The Waletly wordmark is plain text in `{typography.title-md}` `{colors.ink}` until a custom mark exists.

---

## 7. Implementation Notes for Antigravity

### 7.1 Project structure (suggested)

```
/app
  /(auth)
    /login/page.tsx
    /register/page.tsx
  /(app)
    /layout.tsx              ← auth guard + sidebar nav
    /dashboard/page.tsx
    /transactions/page.tsx
    /wallets/page.tsx
    /wallets/[walletId]/page.tsx
/components
  /ui                        ← shadcn primitives
  /WalletCard.tsx
  /TransactionRow.tsx
  /AddWalletModal.tsx
  /AddTransactionModal.tsx
  /Sidebar.tsx
/lib
  /firebase.ts               ← client init
  /firebase-admin.ts         ← optional, for server actions
  /auth-context.tsx          ← React Context wrapping Firebase Auth state
  /queries.ts                ← Firestore read/write helpers
/types
  /index.ts                  ← Wallet, Transaction types
```

### 7.2 Environment variables

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

### 7.3 Key behaviors to get right

- **Auth guard:** the `/(app)` route group must redirect unauthenticated users to `/login`. Use a client-side `AuthProvider` that listens to `onAuthStateChanged` and exposes `user` + `loading`.
- **Currency grouping on Dashboard:** group wallets by `currency`, sum their balances, render one total card per currency. Display currency symbol AND code for clarity (`$4,210.50 USD`).
- **Adding a transaction must update the wallet balance.** Use a Firestore transaction (or `writeBatch`) to atomically create the transaction doc and increment/decrement the wallet's `balance`. Sign rule: `income` adds, `expense` subtracts.
- **Real-time listeners** (`onSnapshot`) are great for the dashboard and lists so the UI stays in sync after adding a transaction or wallet.
- **All Firestore queries scope to the current user via the path:** `collection(db, 'users', user.uid, 'wallets')` and `collection(db, 'users', user.uid, 'transactions')`. No `where('userId', '==', ...)` filter is needed — ownership comes from the path. Wait until `user` is loaded before issuing any query.
- **Currency formatting:** use `Intl.NumberFormat(undefined, { style: 'currency', currency: wallet.currency })`.
