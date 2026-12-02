// Post-run Debrief: Kill-Cam freeze-frame stats, dual-axis Wave Telemetry Chart, Medal Grade, and Top-5 Hall.

import { medalGrade } from './constants.js';

export function renderDebriefModal(engine) {
  const p = engine.player;
  const cause = engine.causeOfDeath || { source: 'CLAPPER LANCE', timing: '28ms LATE ON PARRY', detail: '28ms LATE ON PARRY · Blink-Dash [Shift] crosses active beams!', wave: engine.wave };
  const grade = medalGrade(engine.score);
  const parryPct = p.parries > 0 ? Math.min(99, Math.round((p.parries / Math.max(p.parries, (p.parryAttempts || p.parries) + 3)) * 100)) : 0;

  setTxt('go-final-score', engine.score.toLocaleString());
  setTxt('go-rank-badge', `${grade.code} · ${grade.title}${engine.newHighScore ? ' · NEW BEST!' : ''}`);
  setTxt('go-cause-main', `FATAL: ${cause.source} — ${cause.timing}`);
  setTxt('go-cause-detail', cause.detail);
  setTxt('go-killcam-meta', `WAVE ${cause.wave || engine.wave} · FREEZE FRAME`);

  const statsEl = document.getElementById('go-stats-strip');
  if (statsEl) {
    statsEl.innerHTML =
      `<div class="gs"><span>PARRY %</span><strong>${parryPct}% (${p.parries})</strong></div>` +
      `<div class="gs"><span>GRAZE SPARKS</span><strong>${p.grazes}</strong></div>` +
      `<div class="gs"><span>PEAK HEAT</span><strong>×${p.peakHeat.toFixed(1)}</strong></div>` +
      `<div class="gs"><span>VS BEST</span><strong>${engine.newHighScore ? '+NEW #1' : `-${(engine.bestScore() - engine.score).toLocaleString()}`}</strong></div>`;
  }

  const lbEl = document.getElementById('go-leaderboard');
  if (lbEl) {
    lbEl.innerHTML = engine.leaderboard.map((r, i) => `
      <li class="${r.isCurrent ? 'cur' : ''}">
        <span class="lbr">#${i + 1}</span>
        <span class="lbi">${r.initials}</span>
        <span class="lbs">${r.score.toLocaleString()}</span>
        <span class="lbw">W${r.wave} · ${r.grade || 'A'}</span>
      </li>`).join('');
  }

  drawTelemetryChart(document.getElementById('sparkline-canvas'), engine.waveHistory);
}

export function drawTelemetryChart(canvas, history) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Dark slate chart backdrop.
  ctx.fillStyle = '#0f1422';
  ctx.fillRect(0, 0, w, h);

  const pts = history && history.length ? history : [{ wave: 1, score: 42000, peakHeat: 2.8 }];
  const padL = 44, padR = 36, padT = 30, padB = 26;
  const gw = w - padL - padR, gh = h - padT - padB;
  const maxS = Math.max(100000, ...pts.map((d) => d.score));

  // Horizontal grid lines + dual-axis labels (Left = Score, Right = Heat x1..x8).
  ctx.strokeStyle = 'rgba(255, 216, 107, 0.14)';
  ctx.lineWidth = 1;
  ctx.font = '700 10px system-ui, sans-serif';
  for (let i = 0; i <= 3; i++) {
    const y = padT + (gh * i) / 3;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(w - padR, y); ctx.stroke();
    const sVal = Math.round(((maxS * (3 - i)) / 3) / 1000);
    ctx.fillStyle = '#ffd86b'; ctx.textAlign = 'right';
    ctx.fillText(`${sVal}k`, padL - 6, y + 3);
    const hVal = (8 - i * 2.33).toFixed(0);
    ctx.fillStyle = '#ff6b4a'; ctx.textAlign = 'left';
    ctx.fillText(`×${Math.max(1, Number(hVal))}`, w - padR + 6, y + 3);
  }

  const xOf = (idx) => padL + (pts.length === 1 ? gw * 0.5 : (idx / (pts.length - 1)) * gw);
  const yScore = (s) => padT + gh - (s / maxS) * gh;
  const yHeat = (ht) => padT + gh - (Math.max(0, ht - 1) / 7) * gh;

  // Score area fill + bright gold polyline.
  ctx.fillStyle = 'rgba(255, 216, 107, 0.14)';
  ctx.beginPath();
  ctx.moveTo(xOf(0), padT + gh);
  pts.forEach((d, i) => ctx.lineTo(xOf(i), yScore(d.score)));
  ctx.lineTo(xOf(pts.length - 1), padT + gh);
  ctx.closePath(); ctx.fill();

  ctx.strokeStyle = '#ffd86b'; ctx.lineWidth = 2.8;
  ctx.beginPath();
  pts.forEach((d, i) => (i === 0 ? ctx.moveTo(xOf(i), yScore(d.score)) : ctx.lineTo(xOf(i), yScore(d.score))));
  ctx.stroke();

  // Heat Multiplier dashed crimson-orange line.
  ctx.strokeStyle = '#ff6242'; ctx.lineWidth = 2.4; ctx.setLineDash([5, 4]);
  ctx.beginPath();
  pts.forEach((d, i) => (i === 0 ? ctx.moveTo(xOf(i), yHeat(d.peakHeat)) : ctx.lineTo(xOf(i), yHeat(d.peakHeat))));
  ctx.stroke();
  ctx.setLineDash([]);

  // Wave X-axis markers & nodes.
  pts.forEach((d, i) => {
    const x = xOf(i);
    ctx.fillStyle = '#ffd86b'; ctx.beginPath(); ctx.arc(x, yScore(d.score), 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff6242'; ctx.beginPath(); ctx.arc(x, yHeat(d.peakHeat), 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#a8b6cf'; ctx.textAlign = 'center';
    ctx.fillText(`W${d.wave}`, x, h - 8);
  });

  // Fatal wave callout badge at end of curve.
  const last = pts[pts.length - 1];
  const fx = xOf(pts.length - 1), fy = Math.min(yScore(last.score), yHeat(last.peakHeat));
  ctx.fillStyle = '#d92d3b';
  ctx.fillRect(Math.min(w - padR - 62, fx - 34), Math.max(4, fy - 22), 62, 15);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 9px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`FATAL W${last.wave}`, Math.min(w - padR - 62, fx - 34) + 31, Math.max(4, fy - 22) + 11);
}

function setTxt(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = String(val);
}
