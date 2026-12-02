// Illustrated Bellwarden hero: crisp dark-ink silhouette, crimson cape, bronze tuning-hammer, buckler, parry crescent.
import { PLAYER_CFG } from './constants.js';
import { TAU, disc, linGrad, poly, radGrad, seg } from './canvas-primitives.js';

export function drawPlayer(ctx, engine) {
  const p = engine.player, f = engine.frame || 0;
  for (const a of engine.afterimages) {
    ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(a.angle ?? p.aimAngle); ctx.globalAlpha = (a.life / Math.max(1, a.maxLife)) * 0.44;
    poly(ctx, [24, 0, -4, -19, -19, -11, -15, 0, -19, 11, -4, 19], '#42e0d2', '#ffd86b', 2); ctx.restore();
  }
  const gr = PLAYER_CFG.grazeRadius + (engine.mods?.grazeBonusPx || 0);
  ctx.save(); ctx.translate(p.x, p.y);
  disc(ctx, 0, 0, gr + 10, radGrad(ctx, 0, 0, 14, gr + 10, [[0, p.heat >= 5 ? 'rgba(255,196,72,.18)' : 'rgba(66,224,210,.12)'], [1, 'rgba(66,224,210,0)']]));
  ctx.rotate(f * 0.015); ctx.setLineDash([10, 7]);
  disc(ctx, 0, 0, gr, null, p.heat >= 4 ? 'rgba(92,245,232,.68)' : 'rgba(66,224,210,.38)', 2); ctx.setLineDash([]); ctx.restore();

  drawCape(ctx, p, f);
  if (p.strikeActive > 0) drawParryCrescent(ctx, p, engine);

  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.aimAngle); ctx.scale(1.16, 1.16);
  disc(ctx, -2, 3, 27, 'rgba(5,4,10,.76)');
  disc(ctx, 4, 0, 40, radGrad(ctx, 4, 0, 8, 40, [[0, 'rgba(255,228,120,.42)'], [1, 'rgba(255,134,48,0)']]));

  ctx.save(); ctx.translate(10, -21); ctx.rotate(-0.42);
  ctx.fillStyle = '#25324a'; ctx.strokeStyle = '#07080e'; ctx.lineWidth = 3.6;
  ctx.beginPath(); ctx.arc(0, 0, 15, -1.25, 1.25); ctx.lineTo(-4, 8); ctx.lineTo(-4, -8); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#56f5e8'; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.arc(0, 0, 13, -1.05, 1.05); ctx.stroke();
  disc(ctx, 4, 0, 3.8, '#ffe27a'); ctx.restore();

  ctx.save(); ctx.rotate(p.strikeActive > 0 ? -0.52 * (p.strikeActive / PLAYER_CFG.strikeActiveFrames) : 0);
  seg(ctx, -2, 13, 40, 20, '#07080e', 10); seg(ctx, -2, 13, 40, 20, '#e09628', 5);
  ctx.translate(39, 20); ctx.rotate(0.18);
  poly(ctx, [-9, -16, 8, -19, 13, -12, 13, 12, 8, 19, -9, 16, -11, 0], linGrad(ctx, -10, -18, 13, 18, [[0, '#fff8cc'], [0.42, '#f0a830'], [1, '#683610']]), '#07080e', 3.4);
  ctx.fillStyle = '#fffce4'; ctx.fillRect(6, -12, 4.5, 24); ctx.restore();

  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(-4, s * 16); ctx.rotate(s * -0.25);
    ctx.fillStyle = linGrad(ctx, -12, -10, 12, 10, [[0, '#ffe680'], [0.45, '#c47822'], [1, '#2a1d28']]); ctx.strokeStyle = '#07080e'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-13, 0); ctx.quadraticCurveTo(-8, -11 * s, 11, -8 * s); ctx.lineTo(14, 0); ctx.quadraticCurveTo(4, 9 * s, -13, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    disc(ctx, 4, -3 * s, 2.3, '#fff6c4'); disc(ctx, -4, -2 * s, 1.9, '#fff6c4'); ctx.restore();
  }

  const fl = p.invulnFrames > 0 && Math.floor(f / 3) % 2;
  ctx.fillStyle = fl ? '#fff' : '#a81c2e'; ctx.strokeStyle = '#07080e'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.ellipse(-2, 0, 16, 14, 0, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.fillStyle = radGrad(ctx, 4, -4, 2, 16, [[0, fl ? '#fff' : '#fff8cc'], [0.55, fl ? '#ffe8a0' : '#ebb034'], [1, '#582e10']]); ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(17, 0); ctx.quadraticCurveTo(13, -14, -3, -14); ctx.lineTo(-15, -7); ctx.lineTo(-17, 0); ctx.lineTo(-15, 7); ctx.lineTo(-3, 14); ctx.quadraticCurveTo(13, 14, 17, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  poly(ctx, [15, 0, 6, -9.5, 2, -7.5, 8, 0, 2, 7.5, 6, 9.5], '#0a0e1a');
  ctx.fillStyle = '#70fff4';
  ctx.beginPath(); ctx.ellipse(9.5, -4.4, 3.5, 2, -0.3, 0, TAU); ctx.ellipse(9.5, 4.4, 3.5, 2, 0.3, 0, TAU); ctx.fill();
  poly(ctx, [-19, 0, -4, -4.8, 5, 0, -4, 4.8], '#f03444', '#07080e', 2.4);
  if (p.amberWardReady) { ctx.strokeStyle = 'rgba(132,200,255,.82)'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(0, 0, 29, -1.4, 1.4); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 29, Math.PI - 1.4, Math.PI + 1.4); ctx.stroke(); }
  ctx.restore();
}

function drawCape(ctx, p, f) {
  if (!p.scarf || p.scarf.length < 2) return;
  const pts = p.scarf, L = [], R = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, l = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / l, ny = dx / l, t = i / (pts.length - 1), w = (1 - t * 0.68) * 13 + 3, wv = Math.sin(f * 0.22 + i * 0.9) * 3.8 * t;
    L.push(pts[i].x + nx * (w + wv), pts[i].y + ny * (w + wv)); R.unshift(pts[i].x - nx * (w - wv), pts[i].y - ny * (w - wv));
  }
  const all = [...L, ...R];
  poly(ctx, all, linGrad(ctx, pts[0].x, pts[0].y, pts[pts.length - 1].x, pts[pts.length - 1].y, [[0, '#d81e34'], [0.55, '#f24230'], [1, '#ff983c']]), '#07080e', 3.4);
  poly(ctx, all, null, '#ffe078', 1.4);
}

function drawParryCrescent(ctx, p, e) {
  const ha = (PLAYER_CFG.strikeArc + (e.mods?.strikeArcBonus || 0)) * 0.48, pr = p.strikeActive / PLAYER_CFG.strikeActiveFrames, ro = PLAYER_CFG.strikeRange + 12, ri = PLAYER_CFG.strikeRange - 14;
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.strikeAngle);
  ctx.fillStyle = radGrad(ctx, 0, 0, ri - 6, ro + 12, [[0, 'rgba(66,224,210,0)'], [0.65, `rgba(255,212,84,${0.36 * pr})`], [0.9, `rgba(255,248,205,${0.72 * pr})`], [1, 'rgba(255,212,84,0)']]);
  ctx.beginPath(); ctx.arc(0, 0, ro + 8, -ha, ha); ctx.arc(0, 0, ri, ha, -ha, true); ctx.closePath(); ctx.fill();
  for (const [r, c, lw, m] of [[ro, '#ffd86b', 5.5 * pr + 2.5, 1], [ro + 2, '#fff', 2.4 * pr + 1, 0.85], [ri + 4, 'rgba(90,248,236,.8)', 2, 0.72]]) {
    ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(0, 0, r, -ha * m, ha * m); ctx.stroke();
  }
  ctx.restore();
}
