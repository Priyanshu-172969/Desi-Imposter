# DESI IMPOSTER

**Tagline:** *Trust Nobody. Bluff Everybody.*

An original, offline-first, mobile-first social deduction pass-and-play party game built with React, TypeScript, Vite, Framer Motion, IndexedDB, Web Audio API, and PWA offline caching.

---

## Core Features

- **3 Distinct Game Modes:**
  - **Classic Mode:** Civilians receive the secret word; Imposters receive none (with Hardcore / Standard / Assisted hint levels).
  - **Undercover / Decoy Mode:** Undercover agents receive a closely related decoy word without being told they are Undercover.
  - **Chaos Mode:** Configurable twist probability (`All Imposters`, `Zero Imposters`, `Double Agents`, `Reverse Clues`, `Silent Round`, `One-Word Only`, `Forbidden Clues`, `Sudden Vote`, `Random Speaker Shuffle`).
- **Special Roles (5+ Players):**
  - **Mr. White:** No word, solo win if voted out and guesses the secret word correctly.
  - **Jester:** Knows the word and wins solo (`+4` pts) if they trick the room into voting them out.
  - **Detective:** One private alignment investigation before clues begin.
- **4-Phase Guided Pass-and-Play Flow:**
  1. **Private Role Distribution:** Privacy hand-off curtains, hold-to-peek cards (pointer & keyboard), immediate hide on release, page visibility blur shield, and Quick Hide.
  2. **Structured Clue Circle:** Single reliable countdown timer (`15s` default), speaker rotation with optional "Prevent Imposter Speaking First", Round Modifiers (including a live **Draw One Stroke Each** shared canvas).
  3. **Live Debate & Discussion:** Configurable countdown (`1–4 min`), `+30s` button, last-15s visual tension vignette, heartbeat audio, and haptics.
  4. **Voting & Dramatic Reveal:** Both **Group Consensus** and **Secret Pass-and-Vote Ballots**, automatic tie-breaker runoffs (up to 2 runoffs followed by no-elimination), spotlight reveal, and **Last-Chance Word Steal**.
- **608+ Curated Words Across 20 Categories:**
  - Balanced across `easy`, `medium`, and `hard` difficulties with semantically paired decoys, vague hints, and Taboo Mode words.
  - Persistent **Anti-Repetition Engine** in IndexedDB tracking `usedWordIds` per category/pack.
- **Custom Word Pack Creator, JSON Import/Export & Optional AI Generator:**
  - Create, edit, export, and validate imported JSON packs with detailed error reports.
  - Optional BYOK (Bring-Your-Own-Key) generator (`gemini-3.5-flash-lite` / `gpt-6.1-terra`): keys stay strictly in React memory for the request, are never persisted or hardcoded, and are cleared after generation—note that direct client-side requests make a user's own key visible in local browser/WebView DevTools and network inspection while sent.
- **Tournaments, Scoreboard, Awards & Statistics:**
  - Single Round, Best of 3, Best of 5, Best of 7, Endless, tie-breaker rounds, data-driven Awards, Shareable Result Card, and real session statistics.
- **Bilingual UI (`English` & `हिन्दी`), Dark/Light Themes, Reduced Motion, Synthesized Web Audio & Haptics.**

---

## Project Structure

```text
src/
  components/
    game/          # RoleDistributionPhase, ClueAndDiscussionPhase, VotingPhase, RevealAndResultsPhase
    screens/       # Splash, Onboarding, Home, Setup, HowToPlay, WordPacks, Stats, Settings
    ui/            # BrandArtwork (custom SVGs), CategoryIcon
  data/
    categories.ts  # 20 category definitions (English + Hindi)
    words/         # 608+ curated WordEntry tuples across 4 modular files
  engine/          # Pure, UI-independent gameplay logic & state machine
    constants.ts
    stateMachine.ts
    validation.ts
    wordEngine.ts
    roleAssignment.ts
    votingEngine.ts
    scoringEngine.ts
    gameSessionEngine.ts
  i18n/            # English & Hindi UI translations
  services/        # IndexedDB/LocalStorage persistence, Web Audio synthesizer, Haptics, Optional AI generator
  test/            # Vitest unit & UI integration tests
  types/           # TypeScript domain models
```

---

## Development & Build Instructions

### Prerequisites
- Node.js 24+ (required by `@capacitor/cli@9.1.1`; tested on Node v24.18.0)
- npm 10+

### Install Dependencies
```bash
npm ci
```

### Run Development Server
```bash
npm run dev
```

### Type Check, Lint & Run Tests
```bash
npm run typecheck
npm run lint -- --max-warnings=0
npm test
```

### Production Build, Preview & Capacitor Sync
```bash
npm run build
npm run preview
npm run cap:sync
```

---

## Deployment, Android APK & PWA Installation

### Option A: Android Mobile Game `.apk` (via GitHub Actions — No Android Studio Needed)
1. Push this project to the `main` branch on GitHub.
2. Open the **Actions** tab on GitHub and open the latest **Build Android APK** workflow run (`.github/workflows/build-apk.yml`), or click **Run workflow**.
3. Once finished (~2–3 minutes), download the **`desi-imposter-android-apk`** artifact containing **`desi-imposter-debug.apk`**.
4. Transfer/download the `.apk` onto your Android phone, tap it, allow **Install from this source** if prompted, and play offline as a native portrait mobile game!

### Option B: Build `.apk` Locally (if Android Studio / JDK 21 is installed)
```powershell
npm run cap:sync
cd android
.\gradlew.bat assembleDebug
```
The compiled APK will be at `android/app/build/outputs/apk/debug/app-debug.apk`.

### Option C: Install as PWA (Android & iOS)
1. Run `npm run build` to generate the static bundle + Workbox service worker (`dist/sw.js` and `dist/manifest.webmanifest`).
2. Deploy the `dist/` directory to any static host (Vercel, Netlify, Cloudflare Pages, GitHub Pages, or local HTTPS server).
3. **Install as PWA:**
   - **Android / Chrome / Edge:** Tap the browser menu and select **Install app** / **Add to Home screen**.
   - **iOS Safari:** Tap **Share** -> **Add to Home Screen**.
   - After initial load, all 20 built-in categories, sounds, and gameplay work completely offline.

---

## Custom Word Pack JSON Schema

```json
{
  "schemaVersion": 1,
  "name": "Our Hostel",
  "description": "Inside jokes and memories",
  "words": [
    {
      "id": "hostel_01",
      "word": "Night Canteen",
      "decoyWord": "Maggi Point",
      "difficulty": "easy",
      "vagueHint": "2 AM hunger spot",
      "tabooWords": ["maggi", "tea", "night"]
    }
  ]
}
```
