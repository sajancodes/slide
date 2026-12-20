# Ozone (O₃) — 3D Chemistry Classroom Presentation

An interactive, offline-ready 3D presentation covering **Unit 9.3: Ozone** from *Unit 9: Chemistry of Non Metals*, built with React, Three.js (`@react-three/fiber`), Zustand, Framer Motion, and locally bundled Inter / JetBrains Mono fonts.

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production Build & Offline Preview

```bash
npm run build
npm run preview
```

Serve the built app offline with `npm run preview`—all fonts, shaders, molecular geometry, and Earth textures are bundled or procedurally generated with zero runtime network requests required for presenting.

## Keyboard Shortcuts

- `ArrowRight` / `Space` — Next internal step or next slide
- `ArrowLeft` — Previous internal step or previous slide
- `F` — Toggle fullscreen
- `N` — Toggle presenter speaking notes

## Customizing Constants

All chemistry facts, equations, and configurable values live in **`src/content/facts.ts`**:

- **`PRESENTER_NAME`**: Default is `'Sajan Rai'`. Change this string to update Slide 01 and exported Google Slides titles.
- **`SURFACE_PPM`**: Default is `0.3` (matching Unit 9.3 page 8; page 7 also notes `0.04`). Change this single constant to update every surface readout and altitude calculation.

## Optional Google Slides Export

Click **Google Slides** in the top-right corner when online to sign in with Google and export a 12-slide backup deck containing every title, bullet list, and chemical equation. No authentication tokens are written to `localStorage`.
