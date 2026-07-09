# Journal

A cross-platform iOS & Android journaling app built with **Expo React Native** and **Firebase**. Write entries with auto-save, sign in with Google/Facebook/email, and optionally analyze your mood on Yale's **8×8 Mood Meter**.

## Features

- **Journal entries** — clean Apple-inspired editor with title + body
- **Auto-save** — drafts persist locally and sync to the cloud every 800ms; flushes when the app backgrounds
- **Authentication** — email/password, Google, and Facebook (via Firebase Auth)
- **Cloud database** — Firestore stores users and entries with security rules
- **Mood analysis (toggle)** — lexicon-based sentiment maps text to valence × arousal on an 8×8 Mood Meter grid
- **Demo mode** — runs locally without Firebase config for immediate testing

## Project structure

```
journal/
├── mobile/          # Expo React Native app (iOS + Android)
├── functions/       # Firebase Cloud Function for remote sentiment API
├── firebase.json    # Firebase project config
├── firestore.rules  # Security rules
└── firestore.indexes.json
```

## Quick start

### 1. Free disk space & install

Your machine needs free disk space for `node_modules` (~500MB+). Then:

```bash
cd mobile
npm install
cp .env.example .env
# Edit .env with your Firebase credentials
npx expo start
```

Press `i` for iOS simulator or `a` for Android emulator. Use **Try Demo** on the login screen if Firebase is not configured yet.

### 2. Firebase setup

1. Create a project at [Firebase Console](https://console.firebase.google.com)
2. Enable **Authentication** → Email/Password, Google, Facebook
3. Create a **Firestore** database
4. Register a **Web app** and copy config values into `mobile/.env`
5. Deploy rules and functions:

```bash
npm install -g firebase-tools
firebase login
firebase use --add
firebase deploy --only firestore:rules,firestore:indexes,functions
```

6. Set `EXPO_PUBLIC_SENTIMENT_API_URL` to your deployed function URL (e.g. `https://us-central1-PROJECT.cloudfunctions.net/analyzeSentiment`)

### 3. OAuth providers

**Google:** Create OAuth credentials in Google Cloud Console. Add the web client ID to `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`. Add redirect URI: `journal://`

**Facebook:** Create a Facebook app, enable Facebook Login, add `EXPO_PUBLIC_FACEBOOK_APP_ID`. Add OAuth redirect: `journal://`

### 4. Production builds

```bash
cd mobile
npx expo prebuild
npx expo run:ios
npx expo run:android
```

For store releases, use [EAS Build](https://docs.expo.dev/build/introduction/).

## Mood Meter (8×8)

Emotions are mapped on two axes:

| Axis | Range |
|------|-------|
| **Pleasantness** | Unpleasant (col 0) → Pleasant (col 7) |
| **Energy** | High (row 0) → Low (row 7) |

When **Mood Analysis** is enabled in Settings, the app analyzes your entry text and highlights the primary emotion on the grid. Analysis runs on-device by default; when `EXPO_PUBLIC_SENTIMENT_API_URL` is set, the cloud function is used first with on-device fallback.

## Environment variables

See `mobile/.env.example` for all required keys.

## License

MIT
