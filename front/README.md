# Our Universe Frontend

This package contains the React 19, Vite 8, and Three.js frontend for Our Universe. See the [root README](../README.md) for full workspace setup, backend API documentation, and WhatsApp bridge instructions.

## Scripts

Run these commands from `front/` or with `npm --prefix front`:

```bash
npm install
npm run dev
npm run build
npm run lint
npm run preview
```

During local development, `vite.config.js` proxies `/api` and `/whatsapp-setup` requests to `http://localhost:3001`. For separate frontend hosting, set `VITE_API_BASE_URL` in `front/.env` (see `.env.example`).

## Personalization

Edit `src/config/birthdayData.js` to configure:

- `herName`, `senderName`, `senderShortName`, `relationshipStartDate`, `birthdayDate`, `birthdayTime`, and `requireBirthdayUnlock`
- `zodiac`, `jukeboxTracks`, `dateIdeas`, `ourPlaces`, and `secretVault`
- `avatarStyle`, `avatarGlbUrl`, `avatarCompliments`, `avatarVoiceNoteUrl`, and `birthdaySongUrl`
- `memories`, `giftCapsules`, and `openWhenLetters`
