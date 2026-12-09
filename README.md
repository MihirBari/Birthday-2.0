# Our Universe — Interactive 3D Birthday Website

An interactive, romantic 3D birthday web experience built with **React**, **Vite**, and **Three.js**. It blends a dreamy cosmic memory universe (**Concept A**) with an interactive 3D gift box & capsule surprises (**Concept C**), a **Make a Wish** 3D birthday cake with microphone candle-blowing, a live **birthday countdown**, and an **"Open When..."** wax-sealed envelope drawer.

---

## Features

- **3D Avatar on a Glowing Crescent Moon Pedestal**
  - Procedural stylized 3D character with blinking eyes, pointer-tracking head movement, and tap-to-wave + 3D heart burst animations.
  - Supports loading a custom `.glb` model (`Saree_3D_Model_Refined.glb` in `public/models/`) with local Draco & Meshopt decoding, progress indicator on the Welcome Curtain, and celebratory spin/glow reactions.
- **Orbiting 3D Polaroid Memory Stars & Guided Story Tour (Concept A)**
  - Clickable 3D Polaroid frames orbiting the cosmos that open memory cards with dates, captions, Prev/Next story navigation, and optional photos (`imageUrl`).
  - Includes a **Story Tour** mode that smoothly flies the camera from chapter to chapter with auto-play.
- **Ambient Music-Box & Optional Webhook Notifications**
  - Soft synthesized music-box melody (or custom `ambientMusicUrl`) plays after entering and crossfades cleanly into the birthday song during **Make a Wish**.
  - Optional `notificationWebhookUrl` pings you when she makes a birthday wish or claims a coupon.
- **Interactive 3D Gift Box & Reason/Coupon Orbs (Concept C)**
  - Click the 3D velvet gift box (or **Unbox Gift**) to pop open its hinged lid and release orbiting Reason & Birthday Coupon orbs.
  - Coupons can be claimed and persisted in `localStorage`.
- **"Make a Wish" 3D Cake, Birthday Song & Microphone Candle Blow**
  - Smoothly transitions the camera and dims ambient light onto a two-tier 3D birthday cake with seeded strawberries, piped rosettes, sprinkles, a custom topper, and 5 flickering candles.
  - Plays `birthdaySongUrl` automatically when Wish Mode opens and softly pauses/ducks the song while the microphone is listening so speaker audio never triggers the breath sensor.
  - Uses the **Web Audio API** (`AnalyserNode`) to detect blowing into the microphone, flickering and extinguishing the candles into curling smoke wisps, plus an accessible **Hold to Blow Candles** fallback button.
  - Blowing out the candles triggers 3D particle fireworks and glowing sky lanterns carrying her typed wish.
- **Voice Notes & Memory Photos**
  - Supports `voiceNoteUrl` on **"Open When..."** letters, **Memory Polaroids**, and `avatarVoiceNoteUrl` on the 3D avatar tap, plus optional `imageUrl` photos on the orbiting 3D Polaroids.
- **Live Birthday Countdown & Teaser Lock**
  - Uses the native `Temporal` API (with a safe `Date` fallback) to count down to midnight on her birthday.
  - Includes a **Lock Teaser / Preview Full Site** toggle so you can test the full experience before her birthday.
- **"Open When..." Wax-Sealed Secret Drawer**
  - Accessible native `<dialog>` modals featuring wax-sealed envelopes (*"Open on your birthday night"*, *"Open when you miss me"*, etc.) that track opened letters in `localStorage`.

---

## Project Structure — What Was Created & Where

```text
birthday-universe/
├── index.html                          # Document shell & Cormorant Garamond / Plus Jakarta Sans fonts
├── package.json                        # Project scripts & dependencies (react, three, lucide-react)
├── vite.config.js                      # Vite React bundler configuration
├── .oxlintrc.json                      # Oxlint configuration
├── public/                             # Static assets (drop optional .glb model in public/models/)
└── src/
    ├── main.jsx                        # React entry point
    ├── index.css                       # Global theme variables, cosmos background, focus & accessibility helpers
    ├── App.css                         # Glassmorphic HUD, teaser card, wish bar, envelope cards, top-layer <dialog> styles
    ├── App.jsx                         # Root state orchestration (countdown, wish mode, gift unbox, dialogs, localStorage)
    ├── config/
    │   └── birthdayData.js             # Central personalization file (names, birthday date, memories, coupons, letters, .glb URL)
    ├── utils/
    │   ├── countdown.js                # Temporal API birthday countdown calculator with Date fallback
    │   └── useMicBlow.js               # Web Audio API microphone breath detector + hold-to-blow fallback hook
    ├── three/
    │   ├── createAvatar.js             # Crescent moon pedestal, stylized 3D avatar (blink, track, wave) & GLTFLoader hook
    │   └── createUniverseProps.js      # Starfield, orbiting 3D Polaroids, hinged Gift Box & Orbs, 3D Cake, Fireworks & Sky Lanterns
    └── components/
        ├── UniverseCanvas.jsx          # Fullscreen Three.js WebGL scene, OrbitControls, raycasting & camera transitions
        ├── CountdownBar.jsx            # Top bar displaying her name, live countdown, and Lock/Preview toggle
        ├── WishOverlay.jsx             # Make a Wish HUD with wish input, mic breath meter & Hold-to-Blow button
        ├── OpenWhenDialog.jsx          # Native <dialog> for "Open When..." wax-sealed envelopes & letters
        └── DetailDialog.jsx            # Native <dialog> for Polaroid memory cards & redeemable Birthday Coupons
```

---

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Run locally
```bash
npm run dev
```
Open the local URL printed by Vite (by default `http://localhost:5173/`).

### 3. Build & Lint
```bash
npm run build
npm run lint
```

---

## Personalizing for Her

Edit `src/config/birthdayData.js` to customize:
- `herName`, `senderName`, `birthdayDate` (`YYYY-MM-DD`), and `birthdayTime` (`HH:MM:SS`)
- `avatarStyle` colors (`skinColor`, `hairColor`, `dressColor`, `accentColor`, `eyeColor`)
- `avatarGlbUrl`: set to `'/models/girlfriend.glb'` after placing her `.glb` file in `public/models/girlfriend.glb`
- `memories`: Orbiting 3D Polaroid cards
- `giftCapsules`: Reasons you love her and redeemable Birthday Coupons
- `openWhenLetters`: Custom sealed letters for the **"Open When..."** drawer
