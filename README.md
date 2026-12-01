# CINDERBELL

A hand-inked bellfoundry action-arcade game built with vanilla HTML5 Canvas, ES modules, and procedural WebAudio — 100% offline with zero external assets or dependencies.

## Controls
- **WASD / Arrow Keys** — Move the Foundry Striker
- **Mouse** — Aim Resonance Bell Hammer
- **Left Click / Space** — Strike & **Perfect Parry** (reflect projectiles & lunges at 2.5× speed as piercing Resonance Bolts)
- **Right Click / Shift** — **Blink-Dash** (invulnerable dash through beams & volleys, cancels strike recovery)
- **E / F** — **Toll the Great Bell** (converts all projectiles on screen into homing golden Resonance Bolts)
- **R** — **Instant 0ms Restart**
- **1 / 2 / 3** — Pick Foundry Wager card between waves
- **P / Esc** — Pause · **M** — Mute/Unmute Audio

## Run Locally
```bash
node serve.ts
# open http://localhost:8080
```

## Build Dossier
```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
