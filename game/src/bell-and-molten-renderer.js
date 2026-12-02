// Sculpted Cast-Bronze Cathedral Bells + beveled riveted Molten Crucible trenches with lava bubbles & arched quench-bridges.
import { TAU, disc, linGrad, radGrad, rrect, seg } from './canvas-primitives.js';

export function drawMoltenLanes(ctx, engine) {
  for (const l of engine.moltenLanes) {
    ctx.save(); const hz = l.orient === 'horizontal';
    if (l.telegraph > 0) {
      ctx.fillStyle = `rgba(255,88,32,${0.14 + (1 - l.telegraph / Math.max(1, l.maxTelegraph)) * 0.24})`; ctx.fillRect(l.x, l.y, l.w, l.h);
      ctx.strokeStyle = '#ff9c42'; ctx.lineWidth = 2.6; ctx.setLineDash([14, 8]); ctx.strokeRect(l.x, l.y, l.w, l.h); ctx.setLineDash([]); ctx.restore(); continue;
    }
    const sp = 28;
    ctx.fillStyle = linGrad(ctx, l.x - (hz ? 0 : sp), l.y - (hz ? sp : 0), l.x + (hz ? 0 : l.w + sp), l.y + (hz ? l.h + sp : 0), [[0, 'rgba(255,92,28,0)'], [0.25, 'rgba(255,102,28,.3)'], [0.5, 'rgba(255,180,52,.38)'], [0.75, 'rgba(255,102,28,.3)'], [1, 'rgba(255,92,28,0)']]);
    ctx.fillRect(l.x - (hz ? 0 : sp), l.y - (hz ? sp : 0), l.w + (hz ? 0 : sp * 2), l.h + (hz ? sp * 2 : 0));
    ctx.fillStyle = '#231618'; ctx.fillRect(l.x - 8, l.y - 8, l.w + 16, l.h + 16);
    ctx.strokeStyle = '#9e5d2c'; ctx.lineWidth = 2.6; ctx.strokeRect(l.x - 8, l.y - 8, l.w + 16, l.h + 16);
    for (let s = 22; s < (hz ? l.w : l.h) - 18; s += 56) {
      if (hz) { disc(ctx, l.x + s, l.y - 4, 2.2, '#ffd86b'); disc(ctx, l.x + s, l.y + l.h + 4, 2.2, '#ffd86b'); }
      else { disc(ctx, l.x - 4, l.y + s, 2.2, '#ffd86b'); disc(ctx, l.x + l.w + 4, l.y + s, 2.2, '#ffd86b'); }
    }
    ctx.fillStyle = linGrad(ctx, l.x, l.y, hz ? l.x : l.x + l.w, hz ? l.y + l.h : l.y, [[0, '#5a1109'], [0.18, '#c92a14'], [0.38, '#ff7220'], [0.5, '#fff098'], [0.62, '#ff7220'], [0.82, '#c92a14'], [1, '#5a1109']]);
    ctx.fillRect(l.x, l.y, l.w, l.h);

    ctx.save(); ctx.beginPath(); ctx.rect(l.x, l.y, l.w, l.h); ctx.clip();
    drawCurrents(ctx, l, hz);
    for (const q of l.quenchedZones) {
      rrect(ctx, q.x - q.r, l.y - 10, q.r * 2, l.h + 20, 16, '#1b2636', '#d99a32', 4);
      disc(ctx, q.x, q.y, q.r - 6, null, '#42e0d2', 3);
      ctx.strokeStyle = 'rgba(116,250,240,.62)'; ctx.lineWidth = 1.8;
      for (let k = 0; k < 6; k++) { const a = k * 1.05 + 0.2; ctx.beginPath(); ctx.moveTo(q.x + Math.cos(a) * 12, q.y + Math.sin(a) * 12); ctx.lineTo(q.x + Math.cos(a + 0.2) * q.r * 0.62, q.y + Math.sin(a + 0.2) * q.r * 0.62); ctx.lineTo(q.x + Math.cos(a - 0.08) * q.r * 0.88, q.y + Math.sin(a - 0.08) * q.r * 0.88); ctx.stroke(); }
    }
    ctx.restore();
    for (const q of l.quenchedZones) {
      ctx.strokeStyle = '#ffd86b'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(q.x - q.r + 6, l.y - 6); ctx.quadraticCurveTo(q.x, l.y - 16, q.x + q.r - 6, l.y - 6); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(q.x - q.r + 6, l.y + l.h + 6); ctx.quadraticCurveTo(q.x, l.y + l.h + 16, q.x + q.r - 6, l.y + l.h + 6); ctx.stroke();
    }
    for (let s = 54; s < (hz ? l.w : l.h) - 54; s += 86) {
      const mx = hz ? l.x + s : l.x + l.w * 0.5 + Math.sin(s) * 26;
      const my = hz ? l.y - 12 - ((s * 7 + (engine.frame || 0)) % 24) : l.y + s;
      disc(ctx, mx, my, 2.4, s % 2 ? '#fff4b0' : '#ff8c34');
    }
    ctx.restore();
  }
}

function drawCurrents(ctx, l, hz) {
  const span = hz ? l.w : l.h, thick = hz ? l.h : l.w;
  ctx.fillStyle = 'rgba(30,9,8,.68)';
  for (const s of [0, 1]) {
    ctx.beginPath(); hz ? ctx.moveTo(l.x, l.y + s * thick) : ctx.moveTo(l.x + s * thick, l.y);
    for (let t = 0; t <= span; t += 24) { const d = 5 + (Math.sin(t * 0.09 + s * 3.1) * 0.5 + 0.5) * 12; hz ? ctx.lineTo(l.x + t, l.y + (s ? thick - d : d)) : ctx.lineTo(l.x + (s ? thick - d : d), l.y + t); }
    hz ? ctx.lineTo(l.x + span, l.y + s * thick) : ctx.lineTo(l.x + s * thick, l.y + span); ctx.closePath(); ctx.fill();
  }
  for (let r = 0; r < 2; r++) {
    ctx.strokeStyle = r ? 'rgba(255,214,98,.64)' : 'rgba(255,253,228,.9)'; ctx.lineWidth = r ? 1.8 : 2.8; ctx.beginPath();
    for (let t = 0; t <= span; t += 20) {
      const off = Math.sin(t * 0.032 + l.flowPhase + r * 2.2) * (thick * 0.16) + (r ? 5 : -3);
      const x = hz ? l.x + t : l.x + thick * 0.5 + off, y = hz ? l.y + thick * 0.5 + off : l.y + t;
      t ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
  }
  for (let s = 38; s < span - 38; s += 74) disc(ctx, hz ? l.x + s : l.x + thick * 0.5 + Math.sin(s) * 12, hz ? l.y + thick * 0.5 + Math.sin(s + l.flowPhase) * 13 : l.y + s, 5 + (s % 4), 'rgba(255,244,178,.58)', '#ff5818', 1.6);
}

export function drawResonantBell(ctx, bell, frame) {
  const h = Math.max(0, Math.min(1, bell.glow)), hr = 54 + h * 52;
  ctx.save(); ctx.translate(bell.x, bell.y);
  disc(ctx, 0, 0, hr, radGrad(ctx, 0, 0, 8, hr, [[0, h > 0.65 ? `rgba(255,252,220,${0.65 + h * 0.3})` : `rgba(255,216,102,${0.35 + h * 0.48})`], [0.5, `rgba(255,152,42,${0.18 + h * 0.34})`], [1, 'rgba(255,120,30,0)']]));
  disc(ctx, 0, 0, 41, null, h > 0.25 ? '#fff3b8' : 'rgba(232,168,56,.72)', h > 0.25 ? 3.2 : 2.2);
  disc(ctx, 0, 0, 47, null, 'rgba(255,216,107,.35)', 1.4);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + frame * 0.008; seg(ctx, Math.cos(a) * 38, Math.sin(a) * 38, Math.cos(a) * 46, Math.sin(a) * 46); }

  ctx.rotate(bell.swing);
  rrect(ctx, -22, -37, 44, 10, 3, '#252a3a', '#090b12', 2.8); disc(ctx, -16, -32, 2.4, '#ffd86b'); disc(ctx, 16, -32, 2.4, '#ffd86b');
  ctx.fillStyle = linGrad(ctx, -30, -28, 30, 22, [[0, h > 0.6 ? '#fff' : '#ffea98'], [0.32, h > 0.4 ? '#ffe066' : '#e09a30'], [0.72, '#824616'], [1, '#2b160a']]);
  ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(-12, -28); ctx.quadraticCurveTo(0, -34, 12, -28); ctx.bezierCurveTo(18, -14, 24, 4, 32, 18); ctx.quadraticCurveTo(0, 25, -32, 18); ctx.bezierCurveTo(-24, 4, -18, -14, -12, -28); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,248,210,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-7, -23); ctx.quadraticCurveTo(-12, -2, -17, 13); ctx.stroke();
  ctx.strokeStyle = h > 0.4 ? '#fff' : '#ffe27a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-26, 11); ctx.quadraticCurveTo(0, 17, 26, 11); ctx.stroke();
  ctx.strokeStyle = h > 0.55 ? '#fff' : h > 0.15 ? '#ffdf66' : '#ff8c32'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(7, -4); ctx.lineTo(0, 6); ctx.lineTo(-7, -4); ctx.closePath(); ctx.moveTo(-9, -4); ctx.lineTo(9, -4); ctx.stroke();
  disc(ctx, Math.sin(frame * 0.18 + bell.idx) * (2 + h * 6), 22, 7.5, h > 0.5 ? '#fff' : '#ffcf54', '#090b12', 2.6);
  ctx.restore();
}
