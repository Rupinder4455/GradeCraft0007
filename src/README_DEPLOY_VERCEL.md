# Deploying this Next.js app to Vercel

This repository appears to be a Next.js app (uses `app/` and `layout.tsx`). The project currently has no `package.json` at the repo root (if you already have one in your upstream repo, skip the `npm init` step).

Quick summary (pick web or CLI):

- Web: Connect your Git repository to Vercel (recommended). Vercel auto-detects Next.js and sets build settings.
- CLI: Use the `vercel` CLI to deploy directly from your local machine.

Steps to deploy using the Vercel web UI (recommended):

1. Push this project to a Git provider (GitHub/GitLab/Bitbucket).
2. Go to https://vercel.com/new and import your repository.
3. Vercel will auto-detect Next.js and propose the build command `npm run build` and output directory (handled automatically by the Next.js builder).
4. Add environment variables (see below) in the Vercel Project Settings → Environment Variables.
5. Click Deploy.

Steps to deploy using the Vercel CLI (from PowerShell):

1. (Optional) If you don't have `package.json`, create one and ensure the build scripts exist:
```powershell
npm init -y
npm install
# Ensure scripts in package.json include: "build": "next build", "start": "next start"
```

2. Install the Vercel CLI and login:
```powershell
npm install -g vercel
vercel login
```

3. From this project root run:
```powershell
vercel
# or for production deploy
vercel --prod
```

Managing environment variables (Firebase example):

This app contains a Firebase config at `firebase/config.ts`. Recommended environment variables to add to Vercel:

- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`
- `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_FIREBASE_API_KEY`
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`
- `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` (optional)
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`

To add via Vercel web UI: Project → Settings → Environment Variables → Add each variable with values.

To add via Vercel CLI (example):
```powershell
vercel env add NEXT_PUBLIC_FIREBASE_API_KEY production
vercel env add NEXT_PUBLIC_FIREBASE_PROJECT_ID production
# repeat for each variable, or use the web UI to paste values
```

Tip: If `firebase/config.ts` currently exports hard-coded values, consider replacing them to read from `process.env.NEXT_PUBLIC_*` and keep secrets out of source control.

Example usage in `firebase/config.ts` (recommended):
```ts
export const firebaseConfig = {
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || undefined,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
};
```

Once variables are set and code reads from `process.env`, redeploy the project in Vercel.

If you want, I can:

- Add a small patch to `firebase/config.ts` to source these `NEXT_PUBLIC_*` env vars.
- Create a `package.json` scaffold with scripts if you want me to add it here.
- Guide you through connecting the repo to Vercel or running the CLI deploy interactively.

Which of the above would you like me to do next?
