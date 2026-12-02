// Keyboard & mouse controls, responsive 1280x800 viewport scaler, and instant hotkeys.

import { ARENA, STAGE_H, STAGE_W } from './constants.js';

export function createInputController(stageEl, canvas, engine, hud, audio) {
  const input = {
    up: false, down: false, left: false, right: false,
    mouseX: ARENA.cx, mouseY: ARENA.cy - 90,
    strikePressed: false, dashPressed: false, superPressed: false,
  };

  const fit = () => {
    const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
    stageEl.style.transform = `scale(${scale.toFixed(4)})`;
  };
  window.addEventListener('resize', fit);
  fit();

  const setPtr = (ev) => {
    const r = canvas.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) {
      input.mouseX = ((ev.clientX - r.left) / r.width) * STAGE_W;
      input.mouseY = ((ev.clientY - r.top) / r.height) * STAGE_H;
    }
  };

  canvas.addEventListener('mousemove', setPtr);
  canvas.addEventListener('mousedown', (ev) => {
    audio.unlock();
    setPtr(ev);
    if (engine.state !== 'playing') return;
    if (ev.button === 0) input.strikePressed = true;
    if (ev.button === 2) input.dashPressed = true;
  });
  canvas.addEventListener('contextmenu', (ev) => ev.preventDefault());

  const setMove = (code, val) => {
    if (code === 'KeyW' || code === 'ArrowUp') input.up = val;
    if (code === 'KeyS' || code === 'ArrowDown') input.down = val;
    if (code === 'KeyA' || code === 'ArrowLeft') input.left = val;
    if (code === 'KeyD' || code === 'ArrowRight') input.right = val;
  };

  window.addEventListener('keydown', (ev) => {
    if (document.activeElement?.tagName === 'INPUT') {
      if (ev.key === 'Enter') {
        engine.insertScore(document.activeElement.value);
        hud.renderLeaderboard(engine);
        document.activeElement.blur();
      }
      return;
    }
    const c = ev.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(c)) ev.preventDefault();
    audio.unlock();
    setMove(c, true);
    if (ev.repeat) return;
    if (c === 'KeyR') { engine.instantRestart(); hud.sync(engine); return; }
    if (c === 'KeyP' || c === 'Escape') { engine.togglePause(); hud.sync(engine); return; }
    if (c === 'KeyM') { audio.toggleMute(); hud.sync(engine); return; }
    if (engine.state === 'wager') {
      if (c === 'Digit1') engine.pickWager(0);
      if (c === 'Digit2') engine.pickWager(1);
      if (c === 'Digit3') engine.pickWager(2);
      hud.sync(engine);
      return;
    }
    if (engine.state === 'playing') {
      if (c === 'Space') input.strikePressed = true;
      if (c === 'ShiftLeft' || c === 'ShiftRight') input.dashPressed = true;
      if (c === 'KeyE' || c === 'KeyF') input.superPressed = true;
    }
  });

  window.addEventListener('keyup', (ev) => setMove(ev.code, false));
  return input;
}
