# FitWithJeet app (iOS + Android)

Expo (SDK 58) + Expo Router + Supabase. Phase 1: sign up, email confirmation,
log in, password reset, profile/account, account deletion, and the tab shell
(Home, Steps, Account). The step leaderboard (HealthKit / Health Connect) is
phase 2; the Steps tab is a placeholder for it.

Brand colours, fonts (Manrope) and Jeet's links match the website and live in
`src/content/brand.ts`.

## 1. Set up Supabase (one time, about 10 minutes)

1. Create a free project at https://supabase.com (region close to Jeet's clients).
2. **SQL Editor** → paste and run `supabase/migrations/20261206000000_profiles.sql`.
   It creates the `profiles` table with row-level security, the trigger that fills
   it on sign-up, and `delete_my_account()` for in-app account deletion.
3. **Authentication → Email templates**: the app asks people to type a 6-digit
   code, so the emails must contain the code:
   - *Confirm signup*: add `Your code is {{ .Token }}`
   - *Reset password*: add `Your code is {{ .Token }}`
4. **Authentication → Sign In / Providers → Email**: keep "Confirm email" on.
   Before launch, set up custom SMTP (e.g. Resend) under **Authentication → SMTP**;
   Supabase's built-in mailer only sends a few emails an hour.
5. **Project Settings → API**: copy the project URL and the publishable key into
   `.env.local` (start from `.env.example`). Never put the secret/service key in the app.

## 2. Run it

```bash
npm install
npx expo start
```

Scan the QR code with **Expo Go** on an iPhone or Android phone. Everything in
phase 1 runs in Expo Go. Phase 2 (health data) needs a development build:
`npx eas-cli@latest build --profile development`.

## Checks

```bash
npm run typecheck
npm run lint
```

## Before the stores

- Replace the placeholder icon and splash in `assets/` with FitWithJeet artwork.
- Apple Developer account ($99/yr) and Google Play Console ($25 once), ideally in
  Jeet's name so Jeet owns the listings.
- Bundle id / package is `coach.fitwithjeet.app` (in `app.json`); change it before
  the first store build if you prefer another, since it can't change afterwards.
- A privacy policy URL (can live on the website) is required by both stores.
