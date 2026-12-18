# DEEP WATER

A 3D underwater horror escape & monster hunt game built with **Three.js**, **Rapier3D**, **TypeScript**, and **Vite**, targeting **CrazyGames** (Desktop & Mobile).

## Features

- **Two Game Modes:**
  - **Runner Mode:** Cross flooded pools, sinking/breaking/moving/rotating platforms, and underwater corridors while evading the creature.
  - **Monster Mode:** Hunt the runner underwater using Echo detection and Dash attacks.
- **SCP-087-B-Inspired Underwater Monster:** Articulated gaunt humanoid creature with glowing red eyes, procedural horror skin, and 12 blended animation states (`idle`, `slow_swim`, `fast_swim`, `vertical_float`, `head_turn`, `look_at_player`, `search`, `echo_detect`, `attack`, `dash`, `capture`, `disappear`).
- **13 Levels:** Including the expanded multi-area *Deep Corridor* (Level 3), *Flooded Reactor* (Level 11), *Abyssal Trench* (Level 12), and *Surface Escape* (Level 13), with checkpoints and collectibles.
- **Web Audio API Horror Soundscape:** Dynamic proximity tension, underwater low-pass filtering, focus-loss muting, and custom background track support (`public/assets/sound/background/waterDeep.mp3`).
- **CrazyGames SDK v3 Integration:** Lifecycle hooks (`gameplayStart`, `gameplayStop`, `loadingStart`, `loadingStop`, `happytime`) and ad support.

## Development

```bash
npm install
npm run dev
```

## Build for CrazyGames

```bash
npm run build
```

Zip the **contents** inside `dist/` (`index.html` and `assets/` at the root of the `.zip`) and upload to the CrazyGames Developer Portal.
