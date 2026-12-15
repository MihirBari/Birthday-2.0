# Our Universe

Our Universe is an interactive 3D birthday web application with a React and Three.js frontend (`front/`) and an Express and WhatsApp bridge backend (`server/`).

## Workspace structure

```text
Birthday-2.0/
├── package.json            # Root scripts using concurrently and nodemon
├── docs/superpowers/       # Design specs and implementation plans
├── front/                  # React 19, Vite 8, and Three.js web app
│   ├── .env.example        # Optional VITE_API_BASE_URL override
│   ├── package.json        # Frontend scripts (dev, build, lint, preview)
│   ├── vite.config.js      # Vite config with /api and /whatsapp-setup proxy
│   ├── public/             # Static assets (audio, draco decoders, .glb model)
│   └── src/
│       ├── App.jsx         # Root state, audio, claim sync, and route rendering
│       ├── config/
│       │   └── birthdayData.js
│       ├── components/     # UI routes, overlays, dialogs, and 3D canvas
│       ├── three/          # Avatar, pedestal, starfield, gift box, and cake
│       └── utils/          # Countdown, mic blow detection, audio, and API client
└── server/                 # Express 5 and Baileys WhatsApp backend
    ├── .env.example        # Port, WhatsApp number, sender name, admin secret, CORS
    ├── index.js            # HTTP routes, SSE stream, and static dist serving
    ├── store.js            # Claim persistence in server/data/claims.json
    ├── whatsapp.js         # Baileys QR session, notifications, and reply parsing
    └── setupPage.js        # HTML dashboard served at /whatsapp-setup
```

## Frontend features

The frontend (`front/`) uses hash routing (`#/`, `#/memories`, `#/celebrate`, `#/vault`) in `front/src/utils/useHashRoute.js`:

- **Welcome curtain and countdown lock**: `WelcomeCurtain.jsx` tracks `.glb` loading progress and unlocks Web Audio on entry. Setting `requireBirthdayUnlock: true` in `front/src/config/birthdayData.js` locks the site until the configured birthday midnight, with a `?preview=1` query parameter to bypass the lock.
- **Universe home (`#/`)**: `UniverseCanvas.jsx`, `createAvatar.js`, and `createUniverseProps.js` render a crescent moon pedestal with a procedural or custom `.glb` avatar (`Saree_3D_Model_Refined.glb`), a Capricorn star constellation, and an interactive 3D gift box. Tapping the box or **Open Gift** opens `GiftTray.jsx` with reasons and redeemable coupons.
- **Top bar, Vinyl Jukebox, and Snap Sky**: `CountdownBar.jsx` shows a live relationship duration counter (`togetherTimer.js`), a track switcher (`useBirthdayAudio.js`) across audio files, a synthesized music box, and a synth serenade, plus a **Snap Sky** download button (`snapSkyPhoto.js`) on `#/` and `#/celebrate`.
- **Our Story and 3D globe (`#/memories`)**: `MemoriesPage.jsx` includes **Our Places 3D** (`PlacesGlobe.jsx` with clickable location pins) and **Polaroids** (memory cards and a 3D Guided Story Tour controlled by `StoryTourBar.jsx`).
- **Make a Wish (`#/celebrate`)**: `WishOverlay.jsx` frames a two-tier 3D birthday cake with five candles. `useMicBlow.js` detects blowing through the Web Audio API (`AnalyserNode`) and provides a hold-to-blow fallback button. Blowing out the candles triggers fireworks and sky lanterns, followed by cake slicing, a bouquet reveal, and a downloadable keepsake card (`createKeepsakeCard.js`).
- **Secret Vault and Letters (`#/vault`)**: `VaultPage.jsx` groups **Open When** wax-sealed letters with optional voice notes (`VoiceNotePlayer.jsx`), a three-question **Secret Quiz** that unlocks a VIP pass, and **Date Jar & Passes** for drawing date ideas, submitting claims, and adding comments.

## Backend and WhatsApp bridge

The Express server (`server/index.js`) listens on port `3001` by default and tracks coupons, date ideas, birthday wishes, and vault unlocks.

- **Claim persistence and live sync**: `server/store.js` stores claims in `server/data/claims.json` with short codes (`C#`, `D#`, `W#`, `V#`) and broadcasts updates over Server-Sent Events (`GET /api/claims/stream`). `ClaimStatusBox.jsx` displays pending and confirmed status inside the frontend.
- **WhatsApp notifications and confirmations**: `server/whatsapp.js` connects through `@whiskeysockets/baileys` and stores session keys in `server/auth_info/`. When a claim or comment is posted, the server sends a WhatsApp message to `MY_WHATSAPP_NUMBER` (or your WhatsApp "Message Yourself" chat if left blank). Replying on WhatsApp marks the claim as confirmed on the site.
- **Setup dashboard**: Open `http://localhost:3001/whatsapp-setup` to scan the WhatsApp QR code, inspect connection status, and view live claims.

### Server endpoints

- `GET /api/health`: Returns server status, WhatsApp status, target mode, and claim count.
- `GET /api/claims`: Lists all recorded claims and current WhatsApp status.
- `GET /api/claims/stream`: Streams `snapshot`, `claim:created`, `claim:updated`, and `claim:confirmed` SSE events.
- `POST /api/claims`: Creates or updates a claim (`type`, `itemId`, `title`, `description`, `herName`, `herNote`).
- `POST /api/events`: Maps legacy `notifySender` webhook events (`coupon_claimed`, `date_claimed`, `vault_unlocked`, or wish events) into claims.
- `POST /api/claims/:id/comments`: Appends a comment (`text`, `author`) to a claim and forwards it to WhatsApp.
- `POST /api/claims/:id/confirm`: Manually confirms a claim (`message`, optional `senderName`). Requires `x-admin-secret` header or `secret` query parameter when `ADMIN_SECRET` is set.
- `GET /api/whatsapp/status`: Returns WhatsApp socket status and QR data URL when awaiting scan.
- `POST /api/whatsapp/logout`: Resets the saved WhatsApp session in `server/auth_info/`. Protected by `ADMIN_SECRET` when set.
- `GET /whatsapp-setup`: Serves the WhatsApp pairing and claims dashboard.

## Getting started

### Prerequisites

- Node.js 20 or later (with npm)

### 1. Install dependencies

Root `package.json` does not use npm workspaces, so install dependencies in the root, `front/`, and `server/` directories:

```bash
npm install
npm --prefix front install
npm --prefix server install
```

### 2. Configure environment variables

Copy the example environment files if you need custom settings:

```bash
cp front/.env.example front/.env
cp server/.env.example server/.env
```

`front/.env` variables:

- `VITE_API_BASE_URL`: Backend URL for production builds. Leave blank in local development to use the Vite proxy in `front/vite.config.js`.

`server/.env` variables:

- `PORT`: Express port (defaults to `3001`).
- `MY_WHATSAPP_NUMBER`: Recipient WhatsApp number in digits with country code. Leave blank to message your own linked account.
- `SENDER_DISPLAY_NAME`: Name shown on confirmed claims in the UI (defaults to `Papad`).
- `ADMIN_SECRET`: Optional secret required by `/api/claims/:id/confirm` and `/api/whatsapp/logout`.
- `CORS_ORIGIN`: Comma-separated allowed origins for hosted frontends.
- `DISABLE_WHATSAPP`: Set to `true` to run the claims API without starting Baileys.

### 3. Run in development

Start both the Vite frontend and the Express server together from the repository root:

```bash
npm run dev
```

You can also run each process individually:

```bash
npm run dev:front
npm run dev:server
```

### 4. Build, lint, and production start

```bash
npm run lint
npm run build
npm start
```

When `front/dist/` exists, `server/index.js` serves the built frontend directly alongside `/api` and `/whatsapp-setup`.

## Personalization

Edit `front/src/config/birthdayData.js` to customize names, dates, zodiac text, Jukebox tracks, Date Jar ideas, 3D globe pins, Secret Quiz questions, memories, gift capsules, and "Open When" letters. Place custom audio files in `front/public/audio/`, photos in `front/public/images/`, and a custom `.glb` avatar in `front/public/models/`.
