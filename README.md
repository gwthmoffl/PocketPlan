# PocketPlan

**A budget that's always with you.**

PocketPlan is a responsive, installable personal budgeting web app. Its white and violet design uses system sans typography and comfortable spacing. It opens with an animated logo and supports email/password accounts, Google sign-in through Neon Auth, and a local-only workspace. Light and dark display modes remain available in Settings.

## Run locally

Install the dependencies and start the app:

    npm install
    npm run start

Open http://localhost:8080.

For Vite hot reload during development, use `npm run dev`.

To configure local Google sign-in, pull the branch Auth settings and set `VITE_NEON_AUTH_URL` in `.env.local` to the same value as `NEON_AUTH_BASE_URL`:

    neon env pull --service auth --file .env.local

To build the static app for hosting:

    npm run build

The deployable site is written to `dist/`. Configure `VITE_NEON_AUTH_URL` for the Neon branch before building.

To deploy a preview with Vercel CLI, run `npx vercel`. The local `.env` files and Neon project context are excluded from uploads.

## Project layout

| File                          | Purpose                                                    |
| ----------------------------- | ---------------------------------------------------------- |
| `index.html`                  | App entry point and opening screen                         |
| `app.js`                      | Data, screens, forms and interactions in numbered sections |
| `style.css`                   | Shared styles, responsive layout and animations            |
| `public/sw.js`                | Offline app cache                                          |
| `public/manifest.webmanifest` | Phone installation metadata                                |
| `serve.cjs`                   | Local Vite server                                          |
| `public/assets/`              | PocketPlan logo and app icons                              |
| `neon.ts`                     | Neon Auth branch configuration                             |

## Formatting

Use `npm run format` to format the source or `npm run format:check` to check formatting.

## Install on a phone

Host the complete folder on an HTTPS static website. Open the address in Safari on iPhone and choose Share → Add to Home Screen. On Android, use Chrome’s Install app or Add to Home screen option. The app caches its files for offline use after the first successful visit.

## Android test APK

The locally generated TWA test APK is `android/app-release-signed.apk` (package ID `com.pocketplan.app`); build outputs and the signing key are excluded from Git. It opens the public Vercel preview at https://pocketplan-seven.vercel.app. This self-signed APK is for device testing, not a Play Store release. Keep the local signing key private if you need to distribute compatible updates.

## Features

- INR formatting, Indian digit grouping and date display by default.
- UPI, cash, card and bank-transfer labels for recorded transactions.
- Monthly budgets, savings goals, spending insights and recurring bill plans.
- Financial-year labels using the April–March year.
- Custom categories, profile and opening balance.
- CSV export and JSON backup and restore.
- Fixed violet styling, system sans typography and comfortable spacing.
- Email/password sign-up and sign-in, Google sign-in, and a separate local-only workspace.
- Light or dark display mode.

The initial workspace contains example records. Choose Settings → Clear records to start fresh. Budget records remain in browser storage on this device; signing in does not sync them to Neon. Google-authenticated users receive separate local records per account. Export a backup before clearing browser data.

Create an account with an email and password, sign in with an existing account, or choose **Continue with Google**. **Continue without signing in** opens the local-only workspace. Settings lets you sign out or return to the login screen without clearing records.

Neon's shared Google OAuth credentials are for development and pre-production testing only. Before letting end users sign in, configure your own Google OAuth credentials and register the production app origin as a trusted Neon Auth domain.
Email verification is currently disabled on this branch; require verification before allowing public account creation.

Recording a bill payment or savings contribution updates local records only. PocketPlan does not connect to banks, initiate payments or sync across devices. Currency settings change display formatting and do not convert amounts.
