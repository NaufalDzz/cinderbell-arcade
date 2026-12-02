[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/NaufalDzz/cinderbell-arcade/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/NaufalDzz/cinderbell-arcade/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Built for [Make the best arcade game](https://make.fun/bounty/best-arcade-game-20261201-2000) on [make.fun](https://make.fun).

# CINDERBELL — Harmonic Crucible

A full-bleed midnight-brass bellfoundry action-arcade game built with 24 modular vanilla ES modules, HTML5 Canvas, and procedural WebAudio bronze bell synthesis — 100% offline with zero external assets or dependencies.

## Features
- **Great Bell Harmonic Chain & Molten Crucible Lanes:** Strike or Perfect-Parry into 3 physical Resonant Bronze Bells to arc multi-filament golden lightning across the foundry, shatter enemy bullet curtains into golden score sparks, and quench glowing Molten Crucible Floor Lanes into safe basalt bridges.
- **16 Forge Relics & 4 Named Forge Sets (`RESONANCE`, `QUICKSILVER`, `CRUCIBLE`, `AEGIS`):** Build 2pc and 3pc set bonuses across 10 escalating waves, 8 distinct enemy silhouettes, and 3 multi-phase bosses (`SLAG WARDEN`, `THE CLAPPER COLOSSUS`, `CRUCIBLE SERAPH`).
- **Between-Wave Foundry Wagers:** High-stakes `PICK 1 OF 3` risk-reward cards with live score math and Forge Set progress pips.
- **Kill-Cam Telemetry Debrief:** Instant freeze-frame reticle showing exact parry miss timing (`ms`), dual-axis Wave Score & Heat Chart, Medal Grade, and `[R]` instant retry.

## Controls
- **WASD / Arrow Keys** — Move the Bellsmith
- **Mouse** — Aim Resonance Bell-Mallet
- **Left Click / Space** — Strike & **Perfect Parry** (reflects bronze orbs at 2.5× speed & rings Bell Harmonic Chains)
- **Right Click / Shift** — **Blink-Dash** (invulnerable dash through beams & molten lanes)
- **E / F** — **Toll the Great Bell** (overcharged 3-bell harmonic super)
- **R** — **Instant 0ms Retry** · **1 / 2 / 3** — Pick Foundry Wager · **P / Esc** — Pause · **M** — Mute

## Run Locally
```bash
node serve.ts
# open http://localhost:8080
```

## Build Dossier
```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
