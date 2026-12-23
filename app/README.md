# KaamSaathi — App (v0.1)

**Every job. Every stage. With proof. In one look.**

This is the first working version of the KaamSaathi mobile app (Android + iOS + web), built with Expo and React Native. It runs on sample data for a Pune fabrication shop, so you can click through every screen and show it to owners today.

## Run it on your phone (5 minutes)

1. Install **Node.js 20+** from nodejs.org.
2. Install the **Expo Go** app on your Android phone (Play Store).
3. Open a terminal in this folder and run:

   ```bash
   npm install
   npx expo start
   ```

4. Scan the QR code with Expo Go. The app opens on your phone.

To see it in the browser instead: `npx expo start --web`.

> If Expo Go says the SDK version doesn't match, update Expo Go from the Play Store.

## What's inside

| Screen | What it does |
|---|---|
| **Onboarding** | 3 slides + pick your role (owner or shop floor) |
| **Home** | Health score ring, on-track / at-risk / stuck counts, money at risk, "Needs your attention" cards with Call, pending handovers, active jobs, preview of the 7 pm WhatsApp summary |
| **Jobs** | Search + filters (stuck, at risk, on track, delivered), segmented stage bars |
| **Live** | Real-time feed of every update with verified photo proof |
| **Team** | Podium, floor champion, on-time %, update streaks, who is working on what |
| **Job detail** | Stage-by-stage timeline, planned vs actual time, proof photos (tap to zoom), handover accept/reject, "issue solved" |
| **Quick update (+ button)** | Pick job → Done / Progress / Stuck → photo + voice note → success screen with streak |
| **Client link** | Exactly what the client sees: progress %, stages, photos, delivery date |

### The "no one can lie" rules built into the flow

- A stage can only be marked **done with a photo** taken in the app.
- The **next stage must accept the handover** — or reject it and send the work back.
- Every stage has **planned vs actual time**, so delays show up on their own.
- **Stuck** needs a reason, and the owner sees it instantly.

## Project structure

```
src/
  app/            screens (Expo Router — every file is a route)
    (tabs)/       home, jobs, activity (Live), team + custom tab bar
    job/[id].tsx  job detail
    update.tsx    quick update flow
    client/[id]   client link preview
    onboarding.tsx
  components/     Logo, JobCard, UI kit (Tap, Ring, StageBar, Chip, Rise…)
  store/          app state + helpers (health, progress, dates, ₹ format)
  data/           sample company, team, 8 jobs, stage template
  theme/          colours, fonts, radius, shadows
assets/
  images/         onboarding + empty-state illustrations
  proof/          shop-floor proof photos
```

## Design system

- Font: **Plus Jakarta Sans**
- Brand: deep indigo `#14112E`, violet `#5B4BFF`, saffron `#FF8A3D`
- Status: green on track, amber at risk, red stuck, violet delivered
- Every tap gives a small press animation and haptic feedback; lists rise in with a stagger

## Next steps (from the plan)

1. Supabase backend: auth (phone OTP), companies, jobs, stages, updates, photo storage
2. Real camera with time and GPS stamp, offline queue
3. Gemini voice-to-update (Marathi, Hindi, English)
4. WhatsApp Business bot + 7 pm summary (n8n)
5. Public client link page
6. Build an APK with `npx eas-cli@latest build -p android --profile preview`

## Add the Flow images (one command)

The onboarding illustrations and shop-floor proof photos were generated in Google Flow and saved on your computer in
`C:\Users\9421309441\flow-mcp-out\D_1_Aug_2026_KaamSaathi_flow-images`. Until you import them, the app shows branded placeholders.

```bash
npm run import-images
```

If the images are somewhere else, pass the folder: `node scripts/import-flow-images.js "D:\path\to\images"`.
