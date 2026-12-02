// Entry bootstrap: instant playable Wave 1 boot (no blocking splash), fixed 60Hz loop, and deterministic ?shot= staging.

import { DT } from './constants.js';
import { FoundryAudio } from './audio-bell-synth.js';
import { FoundryRenderer } from './vfx-sparks-shockwaves.js';
import { CinderbellEngine } from './engine-loop.js';
import { FoundryHud } from './hud-and-telegraphs.js';
import { createInputController } from './input-controls.js';
import { stageShot } from './shot-staging.js';

const stageEl = document.getElementById('stage');
const canvas = document.getElementById('game-canvas');
const audio = new FoundryAudio();
const renderer = new FoundryRenderer(canvas, document.getElementById('killcam-canvas'));
const engine = new CinderbellEngine(audio, renderer);

const hud = new FoundryHud({
  onPause: () => { engine.togglePause(); hud.sync(engine); },
  onMute: () => { audio.toggleMute(); hud.sync(engine); },
  onRestart: () => { engine.instantRestart(); hud.sync(engine); },
  onPickWager: (i) => { engine.pickWager(i); hud.sync(engine); },
  onSaveInitials: (v) => { engine.insertScore(v); hud.renderLeaderboard(engine); },
});

const input = createInputController(stageEl, canvas, engine, hud, audio);
const q = new URLSearchParams(window.location.search);
const seed = Math.max(1, parseInt(q.get('seed') || '1', 10) || 1);
const shotMode = q.get('shot');
let frozen = false;

if (shotMode) {
  stageShot(engine, shotMode, seed);
  frozen = true;
} else {
  // Instant playable boot: drops straight into live Wave 1 with clear control prompt!
  engine.resetRun(seed, 'playing');
  engine.spawnBanner('CINDERBELL · RING BELLS & PARRY ORBS', '#ffd86b', 150, 'WASD Move · LMB/Space Parry · Shift Dash · E Toll Super');
}

renderer.render(engine);
hud.sync(engine);
window.__CINDERBELL__ = { engine, renderer, hud, input };

let last = performance.now();
let acc = 0;
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) {
    acc += dt;
    while (acc >= DT) {
      engine.step(input);
      input.strikePressed = input.dashPressed = input.superPressed = false;
      acc -= DT;
    }
    renderer.render(engine);
    hud.sync(engine);
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
