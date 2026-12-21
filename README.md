# Threadly

A community discussion app built with Next.js, Chakra UI and Firebase. Users can sign up, create and join communities, post text and images, vote, and comment.

![Threadly home feed](docs/screenshots/home-light.png)

## Features

- **Auth**: email/password sign-up and login, Google sign-in, password reset (Firebase Auth)
- **Communities**: create a community (public / restricted / private), join and leave, member counts, community image for the creator
- **Posts**: text posts with an optional image (Firebase Storage), per-community feed sorted by newest, delete your own posts
- **Voting**: upvote / downvote / change / remove, with atomic counters and one vote per user per post
- **Comments**: comment on posts, delete your own comments, comment counts
- **Home feed**: posts from communities you've joined, or the top-voted posts when logged out
- **Community search**: type in the header to jump to a community by name
- **Summarize thread**: one click summarizes a post and its replies with Chrome's built-in, on-device Summarizer. It is free, needs no API key, and the text never leaves the browser. The button only appears in browsers that support it
- **Dark mode**: follows the system setting, with a toggle in the header
- **Security rules**: Firestore and Storage rules that enforce ownership and keep vote and member counts consistent

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | Next.js 16 (pages router), React 19, TypeScript |
| UI | Chakra UI 2, Emotion, react-icons |
| State | Jotai |
| Backend | Firebase Auth, Cloud Firestore, Cloud Storage, Cloud Functions |

## Getting started

### 1. Create a Firebase project

1. In the [Firebase console](https://console.firebase.google.com/) create a project and add a **Web app**.
2. Enable **Authentication** with the *Email/Password* and *Google* providers.
3. Create a **Cloud Firestore** database and a **Storage** bucket.

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the values from *Project settings → Your apps → Web app*:

| Variable | Example |
| --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | `AIza...` |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `my-project.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `my-project` |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | `my-project.firebasestorage.app` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | `1234567890` |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | `1:1234567890:web:abc123` |

These are Firebase web config values. They are public by design (they ship to the browser), so data protection comes from the security rules below.

### 3. Deploy security rules and indexes

```bash
npm install -g firebase-tools
firebase login
firebase use --add            # select your project
firebase deploy --only firestore:rules,firestore:indexes,storage
```

### 4. (Optional) Deploy Cloud Functions

`functions/` contains two triggers: one creates a `users/{uid}` doc on sign-up, the other deletes a post's comments when the post is deleted. Cloud Functions require the Blaze (pay-as-you-go) plan. The app works without them, but comments of deleted posts are not cleaned up.

```bash
cd functions && npm install && cd ..
firebase deploy --only functions
```

### 5. Run locally

```bash
git clone https://github.com/kalashjain1010/Redit.git
cd Redit
npm install
npm run dev
```

Open http://localhost:3000.

### Local development without a Firebase project

The [Firebase emulators](https://firebase.google.com/docs/emulator-suite) need Java 11 or newer. Put this in `.env.local`:

```bash
NEXT_PUBLIC_USE_FIREBASE_EMULATORS=true
NEXT_PUBLIC_FIREBASE_API_KEY=demo-key
NEXT_PUBLIC_FIREBASE_PROJECT_ID=demo-reddit
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=localhost
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=demo-reddit.appspot.com
```

Then run `npm run emulators` (Auth on :9099, Firestore on :8088, Storage on :9199, using the rules in this repo) alongside `npm run dev`. The Cloud Functions aren't emulated, so user profile documents and post cleanup on delete don't run locally.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (builds without env vars; Firebase calls fail until they are set) |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run emulators` | Start the Auth, Firestore and Storage emulators |

## Deploying to Vercel

1. Import the repo in [Vercel](https://vercel.com/new); the Next.js framework preset is detected automatically.
2. Add the six `NEXT_PUBLIC_FIREBASE_*` variables under *Settings → Environment Variables*.
3. Deploy, then add the Vercel domain to *Firebase console → Authentication → Settings → Authorized domains* so Google sign-in works.

## Screenshots

| Dark mode | Mobile |
| --- | --- |
| ![Dark mode](docs/screenshots/home-dark.png) | ![Mobile](docs/screenshots/home-mobile.png) |

## Project structure

```
src/
  atoms/       Jotai state (auth modal, communities, posts, directory)
  components/  UI: Navbar, Community, Post, Modal, Layout
  firebase/    Firebase client init and auth error messages
  hooks/       useCommunityData, usePosts, useDirectory, useSelectFile
  pages/       /, /r/[community], /r/[community]/submit, /r/[community]/comments/[pid]
functions/     Cloud Functions (user doc creation, comment cleanup)
firestore.rules, storage.rules, firestore.indexes.json
```
