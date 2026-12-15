# Minimal Hero Stage + Gift Tray Design

**Mockup:** [universe-layouts.html](file:///c:/Users/barim/Desktop/Birthday-2.0/.superpowers/brainstorm/2026-12-14-universe-layout/universe-layouts.html)

## Intent and Why
The Universe home view (`/` in `front/src/App.jsx` and `front/src/components/UniverseCanvas.jsx`) currently packs Vanshika's avatar, the Capricorn constellation label, five orbiting 3D Polaroids, the Date Night Jar, the Gift Box, and six large glowing orbs into one narrow 3D space. On a phone portrait screen, these props overlap her silhouette, block the Capricorn title, and blow out the foreground with additive glow sprites. Moving to a Minimal Hero Stage + Gift Tray makes Vanshika the clear centerpiece on mobile while keeping every interactive surprise reachable.

## Goals, Non-Goals, and Anti-Goals
- **Goals:** Unobstructed center portrait stage on mobile (`390x844`) and desktop; Capricorn constellation and label clearly above Vanshika's head; one sleek 3D Gift Box positioned cleanly inside the portrait frame; a frosted 2D Gift Tray that shows all six Reasons and Coupons in a two-column phone grid when opened.
- **Non-Goals:** Changing `Our Story` (`MemoriesPage.jsx`), `Make a Wish` (`WishOverlay.jsx`), `Vault` (`VaultPage.jsx`), or the backend claim/WhatsApp APIs.
- **Anti-Goals:** Overlapping floating Polaroids or orbs on the idle home stage, multi-row camera zone bars above the bottom dock, or tiny 3D targets clipped off the edges of a portrait screen.

## Constraints
- Mobile portrait screens (`aspect < 1`) narrow the horizontal field of view, so `UniverseCanvas.jsx` must adjust camera framing on portrait viewports to keep Vanshika, the Gift Box, and Capricorn inside bounds.
- `StoryTourBar` on `/memories` relies on `memories.getItemPosition(storyIndex)` in `UniverseCanvas.jsx`, so 3D Polaroids must stay mounted and remain hidden (`visible = storyIndex >= 0`) rather than deleted.
- Existing `DetailDialog` (`type: 'capsule'`) handles redeeming coupons and displaying reasons, so Gift Tray items must open `DetailDialog` through `onSelectCapsule`.

## Approaches Considered
1. **Option A — Focal Diorama + Wing Charms:** Keep Date Jar and six smaller 3D charms orbiting in flanking wings while hiding idle Polaroids. Trades mobile portrait simplicity for keeping more 3D props on stage.
2. **Option B — Three-Island Camera Zones:** Separate Polaroids, Vanshika, and Gift/Jar across three panned islands. Rejected because extra zone pills crowd the bottom of narrow phone screens.
3. **Option C — Minimal Hero Stage + Gift Tray (Chosen):** Keep only Vanshika, high Capricorn sky, and one Gift Box on the idle 3D home stage, and display the six gift capsules in a frosted 2D tray. Chosen because mobile is the primary target and it gives crisp, thumb-friendly cards with zero 3D overlap.

## Design Summary
1. **3D Stage (`UniverseCanvas.jsx`, `createUniverseProps.js`):**
   - Raise the Capricorn constellation stars and `"CAPRICORN"` badge (`y` shifted upward in `createStarfield`) so they sit cleanly above Vanshika's head.
   - Adapt camera distance and box placement for portrait screens (`aspect < 1`) so the Gift Box sits cleanly beside Vanshika without clipping off-screen.
   - Hide the 3D Date Jar and orbiting gift orbs from the home stage (`Vault` already hosts Date Night Jar and Coupons), soften the Gift Box inner glow aura, and only show 3D Polaroids when `storyIndex >= 0` (Guided Story Tour).
2. **Gift Tray UI (`GiftTray.jsx`, `App.jsx`, `App.css`):**
   - Replace the `"Orbs Released"` state on the home stage button with `"Open Gift"` / `"Close Gift"`.
   - Tapping either the 3D Gift Box or the button toggles `isGiftOpen` and slides open a frosted glass tray above the button dock showing all `giftCapsules` in a responsive grid (2 columns on phones, 3 columns on wider screens), highlighting redeemed coupons and opening `DetailDialog` on tap.
3. **What's Left to Implementation:**
   - Exact portrait camera offset tuning (`UNIVERSE_CAMERA_POS` / `GiftBox` coordinates) verified visually on both `390x844` and `1440x900` via live Vite build in the browser.
