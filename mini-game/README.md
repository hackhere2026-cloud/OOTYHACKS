# HACK THE CODE — OOTY HACKS

A mobile-first, client-side React game that reveals the OOTY HACKS announcement only after players solve three challenges. No backend or account is needed.

## Run locally

Requires Node.js 20 or newer.

```sh
npm install
npm run dev
```

Vite prints the local development URL. To create a production build locally, run `npm run build`; preview it with `npm run preview`.

## Deploy with Vercel

1. Push this project to a GitHub repository.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the detected Vite settings: build command `npm run build`, output directory `dist`.
4. Deploy. Vercel will provide a public URL such as `https://your-project.vercel.app`.

Alternatively, install the Vercel CLI and run `npx vercel` from this directory, then `npx vercel --prod` for production.

## Generate a QR code

After deployment, replace the URL below with the public production URL (never use localhost), then run:

```sh
npx --yes qrcode "https://your-project.vercel.app" -o ooty-hacks-qr.png
```

Print `ooty-hacks-qr.png` or place it on campaign materials. Test the printed code with a phone before distributing it.

## Game flow

Welcome → three timed skill rounds (repeat an easy three-light pattern, catch two slow-moving data packets, crack an ascending PIN) → victory → cinematic reveal → registration/share. Misses do not erase progress. The timer starts with the game and ends on victory or timeout. Sound can be toggled in the upper-right corner. The announcement and registration link only appear in the reveal state.
