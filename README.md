# Waletly

[![CI](https://github.com/IonBatir/waletly/actions/workflows/ci.yml/badge.svg)](https://github.com/IonBatir/waletly/actions/workflows/ci.yml)

A web app for keeping track of your money across several wallets and currencies.

**[Open the live app](https://waletly-ed36d.web.app)**: create an account with an email address or Google.

![Dashboard with balances per currency, wallets and monthly spending](docs/screenshots/dashboard.png)

| Transactions | Transfer | Phone |
|---|---|---|
| ![List of transactions with search, date and type filters](docs/screenshots/transactions.png) | ![Dialog for moving money between two wallets](docs/screenshots/transfer.png) | ![Dashboard on a phone](docs/screenshots/mobile.png) |

The screenshots use invented data.

## What it does

- Wallets for bank accounts, savings, cash, credit cards and investments, in CHF, EUR, USD or MDL
- Income and expenses in 11 categories
- Transfers between wallets with the same currency
- Total balance per currency, and spending per month and category
- Search and filters by wallet, category, date and type. A category on the dashboard opens its transactions
- Changes appear at once in every open tab

## How it works

Next.js builds the app as static files for Firebase Hosting. There is no server of my own: the browser talks to Firebase Authentication and Cloud Firestore, and security rules protect the data.

| Decision | Reason |
|---|---|
| A transaction and its wallet balance are saved in one Firestore transaction | They cannot get out of step, even when two tabs save at the same moment |
| Balances are added in whole cents | Plain decimals drift: `0.1 + 0.2` is `0.30000000000000004` |
| Dates use the user's own time zone | Just after midnight in Zurich, UTC is still on the day before |
| Data is stored under `users/{uid}` | One short rule keeps each user's data private |

| Folder | Contents |
|---|---|
| `src/app` | Pages: sign-in and registration in `(auth)`, the app in `(main)` |
| `src/components` | Interface parts, grouped by page |
| `src/lib` | Firestore access, money, dates and filters |
| `firestore.rules` | Who can read and write what |
| `tests` | Unit, database and browser tests |

**Built with:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, Firebase, React Hook Form, Zod.

## Run it locally

You need Node.js 22 and a Firebase project with Authentication (email and Google) and Firestore.

```bash
npm install
cp .env.example .env.local   # then fill in your Firebase web app settings
npm run dev
```

To work without a Firebase project, start the emulators (they need Java 25) and set `NEXT_PUBLIC_USE_EMULATORS=true`, `NEXT_PUBLIC_FIREBASE_API_KEY=demo` and `NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-waletly` in `.env.local`:

```bash
npx firebase-tools emulators:start --project demo-waletly --only auth,firestore
```

## Tests

| Command | What it checks |
|---|---|
| `npm test` | Money, dates, filters, spending totals and the transfer form |
| `npm run test:firestore` | Security rules and data code against the Firestore emulator |
| `npm run test:e2e` | The built app in a browser, from registration to a transfer |
| `npm run screenshots` | Recreates the images above |

The last three need Java 25. GitHub Actions runs all of them, with linting and type checks, on every pull request.

## Known limits

- Transactions and wallets cannot be edited or deleted yet.
- Transfers between different currencies are not supported.
- Amounts are shown rounded to whole units. The cents are stored and counted.
- All transactions are loaded at once, which suits personal use but not very long histories.
