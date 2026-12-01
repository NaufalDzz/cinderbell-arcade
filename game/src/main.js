// Entry bootstrap: responsive 1280x800 viewport scaling, input listeners, fixed-step loop & URL modes.

import { ARENA, DT, STAGE_H, STAGE_W } from './constants.js';
import { FoundryAudio } from './audio.js';
import { FoundryRenderer } from './renderer.js';
import { CinderbellEngine } from './engine.js';
import { FoundryHud } from './hud.js';
import { stageShot } from './shots.js';

const stageEl = document.getElementById('stage');
const canvas = document.getElementById('game-canvas');
const audio = new FoundryAudio();
const renderer = new FoundryRenderer(canvas, document.getElementById('killcam-canvas'));
const engine = new CinderbellEngine(audio, renderer);
const hud = new FoundryHud({
  onStart: () => { engine.startPlay(); hud.sync(engine); },
  onPause: () => { engine.togglePause(); hud.sync(engine); },
  onMute: () => { audio.toggleMute(); hud.sync(engine); },
  onRestart: () => { engine.instantRestart(); hud.sync(engine); },
  onPickWager: (i) => { engine.pickWager(i); hud.sync(engine); },
  onSaveInitials: (v) => { engine.insertScore(v); hud.renderLeaderboard(engine); },
});

const input = { up: false, down: false, left: false, right: false, mouseX: ARENA.cx, mouseY: ARENA.cy - 90, strikePressed: false, dashPressed: false, superPressed: false };
const fit = () => { stageEl.style.transform = `scale(${Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H).toFixed(4)})`; };
window.addEventListener('resize', fit); fit();

function setPtr(ev) {
  const r = canvas.getBoundingClientRect();
  if (r.width > 0 && r.height > 0) {
    input.mouseX = ((ev.clientX - r.left) / r.width) * STAGE_W;
    input.mouseY = ((ev.clientY - r.top) / r.height) * STAGE_H;
  }
}
canvas.addEventListener('mousemove', setPtr);
canvas.addEventListener('mousedown', (ev) => {
  audio.unlock(); setPtr(ev);
  if (engine.state !== 'playing') return;
  if (ev.button === 0) input.strikePressed = true;
  if (ev.button === 2) input.dashPressed = true;
});
canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

const moveKey = (c, v) => {
  if (c === 'KeyW' || c === 'ArrowUp') input.up = v;
  if (c === 'KeyS' || c === 'ArrowDown') input.down = v;
  if (c === 'KeyA' || c === 'ArrowLeft') input.left = v;
  if (c === 'KeyD' || c === 'ArrowRight') input.right = v;
};

window.addEventListener('keydown', (ev) => {
  if (document.activeElement?.tagName === 'INPUT') {
    if (ev.key === 'Enter') { engine.insertScore(document.activeElement.value); hud.renderLeaderboard(engine); document.activeElement.blur(); }
    return;
  }
  const c = ev.code;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(c)) ev.preventDefault();
  audio.unlock(); moveKey(c, true);
  if (ev.repeat) return;
  if (engine.state === 'title' && (c === 'Enter' || c === 'Space')) { engine.startPlay(); hud.sync(engine); return; }
  if (c === 'KeyR') { engine.instantRestart(); hud.sync(engine); return; }
  if (c === 'KeyP' || c === 'Escape') { engine.togglePause(); hud.sync(engine); return; }
  if (c === 'KeyM') { audio.toggleMute(); hud.sync(engine); return; }
  if (engine.state === 'wager') {
    if (c === 'Digit1') engine.pickWager(0);
    if (c === 'Digit2') engine.pickWager(1);
    if (c === 'Digit3') engine.pickWager(2);
    hud.sync(engine); return;
  }
  if (engine.state === 'playing') {
    if (c === 'Space') input.strikePressed = true;
    if (c === 'ShiftLeft' || c === 'ShiftRight') input.dashPressed = true;
    if (c === 'KeyE' || c === 'KeyF') input.superPressed = true;
  }
});
window.addEventListener('keyup', (ev) => moveKey(ev.code, false));

const q = new URLSearchParams(window.location.search);
const seed = Math.max(1, parseInt(q.get('seed') || '1', 10) || 1);
const shotMode = q.get('shot');
let frozen = false;
if (shotMode) { stageShot(engine, shotMode, seed); frozen = true; }
else if (q.get('autostart') === '1') { engine.resetRun(seed, 'playing'); engine.spawnBanner('WAVE 1 · RING THE BELL!', '#ffd85c', 75); }
else engine.resetRun(seed, 'title');
renderer.render(engine); hud.sync(engine);

window.__CINDERBELL__ = { engine, renderer, hud, input };
let last = performance.now(), acc = 0;
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!frozen) {
    acc += dt;
    while (acc >= DT) {
      engine.step(input);
      input.strikePressed = input.dashPressed = input.superPressed = false;
      acc -= DT;
    }
    renderer.render(engine); hud.sync(engine);
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
