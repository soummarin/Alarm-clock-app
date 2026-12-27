# RiseUp

A mobile-first alarm clock web app built with **Next.js (App Router, static export)**, **React**, **TypeScript**, and **Capacitor** for Android.

> **Project status:** Work in progress (~55% complete as a production Android alarm app, ~75% as a web/UI prototype). Core UI flows, alarm management, synthesized sounds, and most wake-up challenges work in the browser, while native Android background scheduling and several interactive features are not yet implemented.

## Demo

![RiseUp home, alarms, new alarm, challenges and progress screens](docs/demo/demo.gif)

Recorded in the browser with sample alarms and statistics.

## Implemented Features

### Alarm Management
- Home dashboard with live clock, atmosphere gradient (morning/day/evening/night), next alarm countdown, and optional local weather via the [Open-Meteo API](https://open-meteo.com/) (when browser geolocation is granted).
- Full alarm list (`/alarms`) with active/inactive toggles, repeat day badges, challenge/sound indicators, and delete actions.
- Alarm creation (`/create`) with custom time wheel picker, title, repeat days, sound selection, visual background theme (or custom uploaded photo), and single or chained wake-up challenges.
- Alarm editing modal (`EditAlarmModal`) for updating time, label, repeat schedule, sound, volume slider, vibration toggle, background, snooze duration, and challenges.
- Quick Nap modal (`QuickNapModal`) that adds one-off 10, 20, or 30-minute alarms.
- Client-side persistence in `localStorage` for alarms, settings, and stats.

### Wake-Up Challenges (`/challenges` & `/ring`)
- **Math** — Mental arithmetic problems scaled by difficulty (`easy`, `medium`, `hard`, `extreme`).
- **Expression / Word** — Case-insensitive typing verification of a target phrase.
- **Shake / Movement** — Uses the browser `DeviceMotionEvent` API (with a desktop simulate button).
- **Memory (Codes)** — Short memorization and recall sequence challenge (`emoji` challenge type using numeric code tiles).
- **Tap** — Tap counter challenge with circular progress indicator.
- **Photo** — Captures a camera photo via `getUserMedia` (setup and ring UI present; no image comparison yet).
- **QR Code** — UI scaffold with setup modal and manual input fallback (simulated; see limitations below).
- Multi-challenge chaining on a single alarm with completion screen and confetti animation.

### Audio Engine (`/sounds`)
- Web Audio API synthesizer (`useAlarmSound` and `useSoundPreview`) with 6 built-in sounds (`Morning Energy`, `Energy Burst`, `Digital Retro`, `Soft Piano`, `Birds Singing`, `Ocean Waves`) — no external audio files required.
- Category filtering (`Tous`, `Énergie`, `Calme`, `Nature`, `Fun`) and 4-second live previews with animated waveform bars.

### Clock Tools (`/tools`)
- **World Clock** — Multi-timezone clock list with search and modal to add/remove cities from a built-in list of 20 cities.
- **Chronometer (Stopwatch)** — Start, pause, reset, and lap recording.
- **Countdown Timer** — Circular progress ring, presets, and end-of-timer audio cue.

### Stats, Settings & Localization
- Progress screen (`/stats`) with streak counter, daily morning mood logging, streak freeze toggle, stat cards, and share modal.
- Settings screen (`/settings`) with dark/light theme switching (persisted via `data-theme`), language selection (`en`, `fr`, `ar` with RTL `dir` support), and feature toggles.
- Translation dictionary (`src/i18n/translations.ts`) for English, French, and Arabic.
- Basic PWA setup (`public/manifest.json` and `public/sw.js` cache-first service worker).

### Android Wrapper (`android/`)
- Capacitor 8 Android project configured (`appId: com.nosa.RiseUp`, `appName: RiseUp`, `minSdkVersion: 24`, `targetSdkVersion: 36`, `compileSdkVersion: 36`).

## Current Limitations & Known Gaps

- **No background/native alarm triggering:** Alarm firing in `src/context/AlarmsContext.tsx` relies on a foreground `setInterval` checking `currentSeconds === 0`. Alarms will not ring if the app is closed, killed, or throttled in the background.
- **Minimal Android native integration:** `MainActivity.java` is default Capacitor boilerplate, `AndroidManifest.xml` only declares `INTERNET`, and no Capacitor plugins (e.g., local notifications, camera, haptics, exact alarms, full-screen intent) are installed yet.
- **Snooze does not reschedule:** The Snooze button on `/ring` clears `activeAlarm` and navigates back to `/` without scheduling a follow-up alarm.
- **Alarm volume is unused:** `alarm.volume` is editable and saved, but `useAlarmSound` does not apply it.
- **Simulated QR & unverified Photo challenges:** `QRSetupModal` and `QRChallenge` do not decode or render real QR codes (completion can be simulated directly). `PhotoChallenge` captures a photo but does not compare it against the reference image.
- **Partially mock stats:** `StatsContext` seeds initial non-zero values (`currentStreak: 7`, `alarmsCompleted: 5`, `bestStreak: 12`, `challengesCompleted: 15`), and the weekly bar chart in `/stats` uses a hardcoded `mockWeekly` array rather than `stats.history`.
- **Unwired settings:** The Notifications toggle in `/settings` is hardcoded `checked={true}` with a no-op handler; `wakeFocusMode`, `smartCycleEnabled`, `studentMode`, and `accentColor` are stored but not wired into app logic.
- **Partial i18n coverage:** While `src/i18n/translations.ts` supports `en`, `fr`, and `ar`, most pages still render hardcoded French (and some English) strings.
- **Minor UI/state gaps:** `ShareStreakModal` triggers a browser `alert()` instead of copying/generating an image; world clock `activeCities` in `/tools` resets on reload; `/create` defaults to `'morning-energy'` instead of `settings.selectedDefaultSound`.
- **Missing PWA icons:** `public/manifest.json` references `/icons/icon-192x192.png` and `/icons/icon-512x512.png`, which are not present in `public/`.
- **Lint & tests:** TypeScript passes (`npx tsc --noEmit`), but ESLint currently reports errors/warnings in `src/` and does not yet ignore `android/` in `eslint.config.mjs`. There are no automated tests yet.

## Tech Stack

- **Framework:** Next.js `16.3.3` (App Router, `output: 'export'`, `trailingSlash: true`)
- **UI:** React `19.2.8`, CSS custom properties & CSS Modules, `react-icons`
- **Language:** TypeScript `5`
- **Mobile:** Capacitor `8.5.1` (`@capacitor/core`, `@capacitor/android`, `@capacitor/cli`)
- **APIs:** Web Audio API, `DeviceMotionEvent`, `MediaDevices.getUserMedia`, Geolocation + Open-Meteo API, Service Worker API

## Project Structure

```text
alarm/
├── android/                  # Capacitor Android project (Gradle, manifest, MainActivity, resources)
├── public/                   # Static assets, PWA manifest.json, service worker sw.js
├── src/
│   ├── app/                  # Next.js App Router pages (/, /alarms, /create, /ring, /challenges, /sounds, /stats, /tools, /settings)
│   ├── components/
│   │   ├── challenges/       # Wake-up challenge components & QR setup modal
│   │   ├── ui/               # Reusable UI components (BottomNav, Button, Card, Toggle, TimeWheelPicker, ShareStreakModal)
│   │   ├── EditAlarmModal.tsx
│   │   └── QuickNapModal.tsx
│   ├── context/              # AppProvider, AlarmsContext, SettingsContext, StatsContext
│   ├── hooks/                # useAlarmSound & useSoundPreview (Web Audio API)
│   ├── i18n/                 # EN / FR / AR translation dictionary
│   └── types/                # TypeScript interfaces (Alarm, ChallengeConfig, Stats, Settings)
├── capacitor.config.ts
├── eslint.config.mjs
├── next.config.ts
├── package.json
└── tsconfig.json
```

## Getting Started

### Prerequisites
- Node.js 20+ and npm
- For Android builds: Android Studio, JDK 21, and Android SDK (API 36)

### Web Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Static Build & Type Check

```bash
npx tsc --noEmit
npm run build
```

The static export is generated in `out/` (git-ignored).

### Android Sync & Open

```bash
npm run build
npx cap sync android
npx cap open android
```

> `android/app/src/main/assets/public/`, `android/app/src/main/assets/capacitor.*.json`, `android/app/src/main/res/xml/config.xml`, and `android/capacitor-cordova-android-plugins/` are generated by `npx cap sync android` and are excluded from version control.

## License

No license file is currently included in this repository.
