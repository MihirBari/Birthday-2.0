# Minimal Hero Stage + Gift Tray Implementation Plan

**Goal:** Redesign the Universe home view (`/` route) into Option C (Minimal Hero Stage + Gift Tray) so Vanshika's 3D avatar, the Capricorn constellation, and one Gift Box sit cleanly on portrait mobile screens without overlap, while the six gift reasons and coupons open in a two-column frosted 2D Gift Tray.

**Architecture:** `createUniverseProps.js` raises the Capricorn constellation and badge above the avatar silhouette, removes the 3D orbiting gift orbs from `createGiftBoxAndCapsules` (keeping the hinged lid, inner light, and rising sparkle motes), and scales down/softens the Gift Box aura. `UniverseCanvas.jsx` adapts camera framing for portrait viewports (`aspect < 1`), hides the 3D Date Jar on the home stage, and hides 3D Polaroids except during the Guided Story Tour (`storyIndex >= 0`). `GiftTray.jsx` renders the responsive frosted tray inside `.home-floating-stage` in `App.jsx`, opening `DetailDialog` when any card is tapped.

```mermaid
graph TD
    App[App.jsx / route === '/'] -->|isGiftOpen| Canvas[UniverseCanvas.jsx]
    App -->|isGiftOpen, giftCapsules, redeemedCoupons| Tray[GiftTray.jsx]
    Tray -->|onSelectCapsule| Dialog[DetailDialog.jsx]
    Canvas -->|hit giftbox| App
    Canvas -->|storyIndex >= 0| Polaroids[3D Polaroids]
```

**Tech Stack:** React 19, Three.js, Vite 8, Oxlint, CSS

**Spec:** [2026-12-14-minimal-hero-stage-design.md](file:///c:/Users/barim/Desktop/Birthday-2.0/docs/superpowers/specs/2026-12-14-minimal-hero-stage-design.md)

## Global Constraints
- Mobile (`390x844` portrait) is the primary viewport; Vanshika, pedestal halo, Gift Box, and Capricorn must fit inside the portrait frame without clipping or overlap.
- Preserve `StoryTourBar` 3D tour (`memories.group.visible` must be `true` when `storyIndex >= 0`), `Make a Wish` cake mode, `Our Story`, and `Vault`.
- Follow `oxlint` rules (`npm run lint`) and verify `npm run build` exits `0`.

## Review Focus
- Opening the Gift Box via 3D tap or the bottom button syncs the 3D lid animation and Gift Tray state cleanly.
- Redeeming a coupon via `DetailDialog` updates its redeemed badge inside `GiftTray`.
- Switching from `/` to `/memories` and starting `Play 3D Tour` still reveals the 3D Polaroids and glides the camera to each one.
- Resizing between `390x844` portrait and `1440x900` desktop updates camera framing smoothly without clipping the Gift Box or overlapping the Capricorn label.
- `prefers-reduced-motion: reduce` disables slide-up motion on `.gift-tray`.

---

### Task 1: Clean up 3D stage props and raise Capricorn (`createUniverseProps.js`)

**Files:**
- Modify: `front/src/three/createUniverseProps.js`

- [ ] **Step 1:** In `createStarfield`, raise all `capStars` Y coordinates by `+1.15`, move `capBadge.position` to `(0.05, 2.75, zBack)`, and move `capHitPlane.position` to `(-0.1, 4.0, zBack + 0.1)` so Capricorn and its label sit cleanly above Vanshika's head.
- [ ] **Step 2:** In `createGiftBoxAndCapsules`, position `boxRoot` at `(1.18, 0.08, 1.48)` scaled to `0.82` so it stays outside the `1.84` pedestal halo ring yet inside portrait mobile camera bounds. Tone down `boxGlowLight` (`intensity <= 1.35`) and `boxAura` (`opacity <= 0.34`, scale `1.0`) so it glows softly without blowing out bloom.
- [ ] **Step 3:** Keep the hinged lid animation and rising `motes` inside `createGiftBoxAndCapsules`, and remove the floating `orbItems` / `orbsGroup` spheres from the 3D sky (since `GiftTray` displays all capsules cleanly in 2D).
- [ ] **Step 4:** Verify build and lint pass (`npm run lint` and `npm run build`).

### Task 2: Portrait-aware camera framing and stage visibility (`UniverseCanvas.jsx`)

**Files:**
- Modify: `front/src/components/UniverseCanvas.jsx`

- [ ] **Step 1:** Replace static `UNIVERSE_CAMERA_POS` / `UNIVERSE_TARGET_POS` with a helper `getUniverseFraming(width, height)` that returns `(0, 2.35, 6.8)` targeting `(0, 1.05, 0)` on landscape (`aspect >= 1`) and pulls back smoothly up to `(0, 2.65, 9.8)` targeting `(0, 0.95, 0)` on portrait (`aspect <= 0.5`).
- [ ] **Step 2:** Apply `getUniverseFraming` on initial camera setup, on `handleResize` when not in `isWishMode` and `storyIndex < 0`, and when returning from `isWishMode` or `storyIndex >= 0` to idle Universe mode.
- [ ] **Step 3:** Hide `dateJar.group.visible = false` always (Vault already hosts Date Night Jar), show `memories.group.visible = !s.isWishMode && s.storyIndex >= 0` (only visible during Guided Story Tour), and keep `giftSystem.group.visible = !s.isBackdropDimmed && !s.isWishMode`.
- [ ] **Step 4:** Verify `npm run lint` and `npm run build` pass.

### Task 3: Frosted Gift Tray component and wiring (`GiftTray.jsx`, `App.jsx`, `App.css`)

**Files:**
- Create: `front/src/components/GiftTray.jsx`
- Modify: `front/src/App.jsx`
- Modify: `front/src/App.css`

- [ ] **Step 1:** Create `GiftTray({ capsules, isOpen, redeemedCoupons, onSelectCapsule, onClose })` rendering an accessible region (`id="universe-gift-tray"`) with a compact header (title + close button) and a responsive grid of capsule cards (`Reason` or `Birthday Coupon` tag, title, and `"Claimed"` indicator if `redeemedCoupons.includes(cap.id)`).
- [ ] **Step 2:** Wire `GiftTray` into `App.jsx` inside `.home-floating-stage` (only when `route === '/'`), update the home stage button copy from `'Orbs Released'` / `'Unbox Gift'` to `'Close Gift'` / `'Open Gift'` with `aria-expanded={isGiftOpen}` and `aria-controls="universe-gift-tray"`, and update the toast copy to `'Gift opened! Tap any card below.'`. Reset/close `isGiftOpen` smoothly when navigating away from `'/'` if desired, or preserve state cleanly without blocking other routes.
- [ ] **Step 3:** Add `.gift-tray`, `.gift-tray-grid`, and `.gift-tray-card` styles in `front/src/App.css` using frosted glass tokens (`--glass-bg`, `--glass-border`), 2-column grid on mobile, 3-column grid on `>= 640px`, `44px+` touch targets, `max-height` scroll safety on very short screens, and `@media (prefers-reduced-motion: reduce)` support.
- [ ] **Step 4:** Run `npm run lint` and `npm run build` (must exit `0`).

### Task 4: Browser visual and interactive verification (`390x844` mobile and `1440x900` desktop)

- [ ] **Step 1:** Start Vite dev/preview server in `front/`, open in the browser subagent at `390x844` and `1440x900`.
- [ ] **Step 2:** Enter the universe (`Enter Our Universe`), verify idle home stage has zero prop/text overlap and zero horizontal clipping on `390x844`.
- [ ] **Step 3:** Click `Open Gift` (and test clicking the 3D Gift Box), verify `GiftTray` opens cleanly, tap a coupon card to confirm `DetailDialog` opens, close dialog, navigate to `Our Story` -> `Play 3D Tour` to confirm Polaroids appear during the tour, and check for zero console errors.
