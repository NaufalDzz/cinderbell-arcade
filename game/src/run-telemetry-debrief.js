// Post-run Debrief: prominent GAME OVER, glowing S+ Seal, Kill-Cam, Gold/Cyan Telemetry Curve, Bellsmith Hall.
import { medalGrade } from './constants.js';
import { debriefRankSealSvg } from './wager-emblem-art.js';

export function renderDebriefModal(engine) {
  const p = engine.player, grade = medalGrade(engine.score);
  const cause = engine.causeOfDeath || { source: 'SERAPH LANCE', timing: 'MISSED PARRY BY 28ms', detail: 'Blink-Dash [Shift / RMB] crosses active beams!', wave: engine.wave };
  const pct = p.parries > 0 ? Math.min(99, Math.round((p.parries / Math.max(p.parries, (p.parryAttempts || p.parries) + 3)) * 100)) : 0;

  txt('go-final-score', engine.score.toLocaleString());
  txt('go-rank-title', `${grade.code}-RANK · ${grade.title}${engine.newHighScore ? ' · NEW #1!' : ''}`);
  txt('go-cause-main', `FATAL: ${cause.source} — ${cause.timing}`);
  txt('go-cause-detail', cause.detail);
  txt('go-killcam-meta', `WAVE ${cause.wave || engine.wave} · SLOW-MO`);

  const seal = document.getElementById('go-rank-seal');
  if (seal) seal.innerHTML = debriefRankSealSvg(grade.code, grade.title);
  const st = document.getElementById('go-stats-strip');
  if (st) st.innerHTML = [['PARRY %', `${pct}%`], ['GRAZES', p.grazes], ['PEAK HEAT', `×${p.peakHeat.toFixed(1)}`], ['CHAIN', `×${p.chain}`]].map(([k, v]) => `<div class="gs"><span>${k}</span><strong>${v}</strong></div>`).join('');
  const nb = document.getElementById('go-new-best');
  if (nb) nb.classList.toggle('hidden', !engine.newHighScore);
  const lb = document.getElementById('go-leaderboard');
  if (lb) lb.innerHTML = engine.leaderboard.map((r, i) => `<li class="${r.isCurrent ? 'cur' : ''}"><span class="lbr ${i < 3 ? `rm-${i + 1}` : ''}">#${i + 1}</span><span class="lbi">${r.initials}</span><span class="lbs">${r.score.toLocaleString()}</span><span class="lbw">W${r.wave} · ${r.grade || 'S'}</span></li>`).join('');
  drawTelemetryChart(document.getElementById('sparkline-canvas'), engine.waveHistory);
}

export function drawTelemetryChart(canvas, history) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const bg = ctx.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#221622'); bg.addColorStop(1, '#120d16');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

  const pts = history?.length ? history : [{ wave: 1, score: 48000, peakHeat: 2.8 }];
  const pL = 50, pR = 40, pT = 26, pB = 30, gw = w - pL - pR, gh = h - pT - pB;
  const maxS = Math.max(100000, ...pts.map((d) => d.score));
  ctx.strokeStyle = 'rgba(255,216,107,.22)'; ctx.lineWidth = 1.2; ctx.font = '800 11px system-ui,sans-serif';
  for (let i = 0; i <= 3; i++) {
    const y = pT + (gh * i) / 3;
    ctx.beginPath(); ctx.moveTo(pL, y); ctx.lineTo(w - pR, y); ctx.stroke();
    ctx.fillStyle = '#ffe680'; ctx.textAlign = 'right'; ctx.fillText(`${Math.round(((maxS * (3 - i)) / 3) / 1000)}k`, pL - 7, y + 4);
    ctx.fillStyle = '#68fff4'; ctx.textAlign = 'left'; ctx.fillText(`×${Math.max(1, Math.round(9 - i * 2.66))}`, w - pR + 7, y + 4);
  }
  const xOf = (i) => pL + (pts.length === 1 ? gw * 0.5 : (i / (pts.length - 1)) * gw);
  const yS = (s) => pT + gh - (s / maxS) * gh, yH = (ht) => pT + gh - (Math.max(0, ht - 1) / 8) * gh;

  const ag = ctx.createLinearGradient(0, pT, 0, pT + gh); ag.addColorStop(0, 'rgba(255,220,102,.42)'); ag.addColorStop(1, 'rgba(255,152,38,.05)');
  ctx.fillStyle = ag; ctx.beginPath(); ctx.moveTo(xOf(0), pT + gh); pts.forEach((d, i) => ctx.lineTo(xOf(i), yS(d.score))); ctx.lineTo(xOf(pts.length - 1), pT + gh); ctx.closePath(); ctx.fill();

  for (const [fn, glow, col, w1, w2] of [[(d) => yS(d.score), 'rgba(255,216,96,.42)', '#ffe478', 9, 3.8], [(d) => yH(d.peakHeat), 'rgba(78,242,228,.38)', '#5cf7ea', 8, 3.4]]) {
    ctx.beginPath(); pts.forEach((d, i) => (i ? ctx.lineTo(xOf(i), fn(d)) : ctx.moveTo(xOf(i), fn(d))));
    ctx.strokeStyle = glow; ctx.lineWidth = w1; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w2; ctx.stroke();
  }
  pts.forEach((d, i) => {
    const x = xOf(i); ctx.strokeStyle = '#090b12'; ctx.lineWidth = 1.6;
    ctx.fillStyle = '#fff8c8'; ctx.beginPath(); ctx.arc(x, yS(d.score), 4.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#74fff4'; ctx.beginPath(); ctx.arc(x, yH(d.peakHeat), 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dfd2bc'; ctx.textAlign = 'center'; ctx.fillText(`W${d.wave}`, x, h - 9);
  });
  const last = pts[pts.length - 1], bx = Math.min(w - pR - 74, xOf(pts.length - 1) - 38), by = Math.max(4, Math.min(yS(last.score), yH(last.peakHeat)) - 24);
  ctx.fillStyle = '#e0313d'; ctx.beginPath(); ctx.roundRect(bx, by, 72, 18, 4); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '900 10px system-ui,sans-serif'; ctx.fillText(`FATAL W${last.wave}`, bx + 36, by + 13);
}
function txt(id, v) { const el = document.getElementById(id); if (el) el.textContent = String(v); }
