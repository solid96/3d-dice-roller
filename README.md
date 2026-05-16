# 3D Dice Roller

A production-quality MVP web app for rolling two fair six-sided dice. The dice animate in 3D first, then settle into the exact orientation that matches the generated result.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- React Three Fiber and Three.js
- react-three-rapier for the scene floor collider
- Vitest and React Testing Library
- Playwright

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Tests

```bash
npm run test
```

Optional end-to-end test:

```bash
npm run test:e2e
```

## Build

```bash
npm run build
```

## Fair RNG

`lib/rng.ts` uses `crypto.getRandomValues()` when it is available. Dice values are produced with rejection sampling over 32-bit unsigned integers, which avoids modulo bias by discarding values outside the largest evenly divisible range for six outcomes. Tests can inject a deterministic integer source for repeatable assertions.

## Result Synchronization

The random dice result is generated before animation starts. The 3D scene receives those target values immediately, performs randomized visual rolling and bouncing, then interpolates each die to the Euler orientation from `lib/diceOrientation.ts`. The physics-like motion is visual only; it never determines the result.

## Known Limitations

- The dice use clean cube geometry with visual edge treatment rather than true rounded bevel geometry.
- Sound is optional and the app works without a sound file at `public/sounds/dice-roll.mp3`.
- History is stored in `localStorage`; if browser storage is unavailable, the app falls back to in-memory session history.

## Future Improvements

- Add a true rounded cube geometry.
- Add a small distribution chart for sums from 2 to 12.
- Add richer roll sounds and user-selectable table themes.
