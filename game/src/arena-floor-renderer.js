// Cathedral Bellfoundry Kiln Arena: octagonal molten grates, chamfered corner buttresses, iron chains, radial vents.
import { ARENA, STAGE_H, STAGE_W } from './constants.js';
import { TAU, disc, linGrad, poly, radGrad, seg } from './canvas-primitives.js';
import { drawMoltenLanes, drawResonantBell } from './bell-and-molten-renderer.js';

export function drawFoundryArena(ctx, engine) {
  const ec = !!engine.eclipseMode || engine.wave >= 9, f = engine.frame || 0, pl = 0.8 + Math.sin(f * 0.06) * 0.18;
  ctx.fillStyle = radGrad(ctx, ARENA.cx, ARENA.cy, 70, 780, [[0, ec ? '#3d1016' : '#2a1a16'], [0.55, ec ? '#1e0810' : '#15121b'], [1, '#09070d']]);
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
  ctx.save();
  ctx.fillStyle = ec ? '#380a0d' : '#260d08'; ctx.fillRect(ARENA.x - 10, ARENA.y - 10, ARENA.w + 20, ARENA.h + 20);
  ctx.strokeStyle = linGrad(ctx, ARENA.x, ARENA.y, ARENA.right, ARENA.bottom, [[0, ec ? '#ff3a28' : '#ff7b24'], [0.5, '#ffd86b'], [1, ec ? '#e81c38' : '#e0481e']]);
  ctx.lineWidth = 4; ctx.strokeRect(ARENA.x - 4, ARENA.y - 4, ARENA.w + 8, ARENA.h + 8);

  ctx.beginPath(); ctx.rect(ARENA.x, ARENA.y, ARENA.w, ARENA.h); ctx.clip();
  ctx.fillStyle = radGrad(ctx, ARENA.cx, ARENA.cy, 35, 720, ec ? [[0, '#541419'], [0.46, '#2b0b14'], [1, '#12060c']] : [[0, '#33221e'], [0.48, '#1b1822'], [1, '#0e0e16']]);
  ctx.fillRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);

  drawStoneAndSpokes(ctx, ec, pl);
  drawOctagonalGrate(ctx, ec, f, pl);
  if (engine.player) disc(ctx, engine.player.x, engine.player.y, 180, radGrad(ctx, engine.player.x, engine.player.y, 10, 180, [[0, `rgba(66,224,210,${ec ? 0.2 : 0.15})`], [1, 'rgba(66,224,210,0)']]));
  for (const x of [ARENA.x + 28, ARENA.right - 28]) disc(ctx, x, ARENA.cy, 210, radGrad(ctx, x, ARENA.cy, 20, 210, [[0, `rgba(255,126,38,${0.26 * pl})`], [1, 'rgba(255,82,24,0)']]));
  if (engine.bells.length >= 3) poly(ctx, engine.bells.slice(0, 3).flatMap((b) => [b.x, b.y]), null, ec ? 'rgba(255,196,82,.36)' : 'rgba(232,168,56,.34)', 5);
  drawMoltenLanes(ctx, engine);
  drawButtressesAndCorners(ctx, ec, f, pl);
  for (let i = 0; i < (ec ? 42 : 24); i++) {
    ctx.globalAlpha = 0.45 + (i % 5) * 0.1;
    disc(ctx, ARENA.x + 40 + (Math.sin(i * 97.31) * 0.5 + 0.5) * (ARENA.w - 80) + Math.sin(f * 0.02 + i) * 18, ARENA.bottom - ((f * (0.9 + (i % 4) * 0.35) + i * 53) % ARENA.h), 1.6 + (i % 3) * 1.1, i % 3 === 0 ? '#fff4b8' : ec ? '#ff5228' : '#ffaa38');
  }
  ctx.globalAlpha = 1;
  if (ec) { ctx.fillStyle = radGrad(ctx, ARENA.cx, ARENA.cy, 240, 740, [[0, 'rgba(255,140,40,0)'], [0.7, 'rgba(220,34,42,.18)'], [1, 'rgba(120,10,24,.52)']]); ctx.fillRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h); }
  ctx.restore();
  ctx.strokeStyle = ec ? '#ff9638' : '#e0a038'; ctx.lineWidth = 3.5; ctx.strokeRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);
  for (const bell of engine.bells) drawResonantBell(ctx, bell, f);
}

function drawStoneAndSpokes(ctx, ec, pl) {
  ctx.save(); ctx.strokeStyle = ec ? 'rgba(18,5,10,.62)' : 'rgba(8,7,14,.55)'; ctx.lineWidth = 1.6;
  for (let r = 0, y = ARENA.y; y < ARENA.bottom; r++, y += 62) {
    seg(ctx, ARENA.x, y, ARENA.right, y);
    for (let x = ARENA.x + (r % 2) * 41; x < ARENA.right; x += 82) seg(ctx, x, y, x, y + 62);
  }
  ctx.translate(ARENA.cx, ARENA.cy);
  for (const r of [245, 345, 455]) disc(ctx, 0, 0, r, null, ec ? 'rgba(255,172,72,.32)' : 'rgba(232,168,56,.24)', 2);
  for (let i = 0; i < 6; i++) {
    ctx.save(); ctx.rotate((i / 6) * TAU + Math.PI / 6);
    ctx.fillStyle = '#12080a'; ctx.fillRect(142, ec ? -16 : -10, 480, ec ? 32 : 20);
    if (ec) {
      ctx.fillStyle = linGrad(ctx, 142, -14, 142, 14, [[0, '#9e1612'], [0.28, '#ff4d1c'], [0.5, '#fff098'], [0.72, '#ff4d1c'], [1, '#9e1612']]); ctx.fillRect(144, -12, 476, 24);
      ctx.fillStyle = linGrad(ctx, 140, 0, 560, 0, [[0, `rgba(255,220,102,${0.48 * pl})`], [0.6, `rgba(255,78,28,${0.25 * pl})`], [1, 'rgba(255,48,28,0)']]); ctx.fillRect(140, -34, 460, 68);
    } else { ctx.fillStyle = `rgba(255,112,32,${0.48 * pl})`; ctx.fillRect(146, -5, 468, 10); ctx.fillStyle = '#ffe588'; ctx.fillRect(146, -1.6, 468, 3.2); }
    ctx.fillStyle = '#1e1c26'; for (let x = 166; x < 600; x += 28) ctx.fillRect(x, ec ? -16 : -10, 6, ec ? 32 : 20);
    ctx.restore();
  }
  ctx.restore();
}

function drawOctagonalGrate(ctx, ec, f, pl) {
  ctx.save(); ctx.translate(ARENA.cx, ARENA.cy);
  const oct = (r) => Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU + Math.PI / 8; return [Math.cos(a) * r, Math.sin(a) * r]; }).flat();
  disc(ctx, 0, 0, 245, radGrad(ctx, 0, 0, 60, 245, [[0, `rgba(255,${ec ? 126 : 134},36,${(ec ? 0.48 : 0.34) * pl})`], [0.65, ec ? 'rgba(220,38,32,.18)' : 'rgba(255,82,24,.1)'], [1, 'rgba(255,82,24,0)']]));
  poly(ctx, oct(158), '#160b0e');
  ctx.save(); poly(ctx, oct(146)); ctx.clip();
  ctx.fillStyle = radGrad(ctx, 0, 0, 12, 148, [[0, ec ? '#fff6bd' : '#ffcf5c'], [0.45, ec ? '#ff461e' : '#c94316'], [1, '#3b0d0e']]); ctx.fillRect(-150, -150, 300, 300);
  ctx.strokeStyle = 'rgba(255,245,190,.75)'; ctx.lineWidth = 3;
  for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + f * 0.004; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(a + 0.4) * 76, Math.sin(a + 0.4) * 76, Math.cos(a) * 144, Math.sin(a) * 144); ctx.stroke(); }
  ctx.strokeStyle = '#191a24'; ctx.lineWidth = 8;
  for (let d = -132; d <= 132; d += 26) { seg(ctx, d, -150, d, 150); seg(ctx, -150, d, 150, d); }
  for (const r of [56, 104]) disc(ctx, 0, 0, r, null, '#2d2834', 2);
  ctx.restore();
  const bolts = oct(152);
  poly(ctx, bolts, null, '#d99630', 5); poly(ctx, oct(146), null, '#090b12', 2.5);
  for (let i = 0; i < bolts.length; i += 2) disc(ctx, bolts[i], bolts[i + 1], 4, '#ffe594');
  ctx.restore();
}

function drawButtressesAndCorners(ctx, ec, f, pl) {
  for (const [cx, cy, sx, sy] of [[ARENA.x, ARENA.y, 1, 1], [ARENA.right, ARENA.y, -1, 1], [ARENA.x, ARENA.bottom, 1, -1], [ARENA.right, ARENA.bottom, -1, -1]]) {
    poly(ctx, [cx, cy, cx + sx * 94, cy, cx + sx * 56, cy + sy * 30, cx + sx * 30, cy + sy * 56, cx, cy + sy * 94], '#231f2a', '#090b12', 3);
    ctx.strokeStyle = 'rgba(232,168,56,.42)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(cx + sx * 126, cy); ctx.quadraticCurveTo(cx + sx * 64, cy + sy * 64, cx, cy + sy * 126); ctx.stroke();
    ctx.strokeStyle = '#d49532'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx + sx * 74, cy + sy * 4); ctx.lineTo(cx + sx * 44, cy + sy * 26); ctx.lineTo(cx + sx * 26, cy + sy * 44); ctx.lineTo(cx + sx * 4, cy + sy * 74); ctx.stroke();
    const bx = cx + sx * 32, by = cy + sy * 32;
    disc(ctx, bx, by, 76, radGrad(ctx, bx, by, 4, 76, [[0, `rgba(255,216,96,${0.66 * pl})`], [0.5, ec ? 'rgba(255,58,36,.28)' : 'rgba(255,108,32,.24)'], [1, 'rgba(255,70,24,0)']]));
    disc(ctx, bx, by, 13, '#252634', '#e8a838', 2.4); disc(ctx, bx, by, 6 + Math.sin(f * 0.2 + cx) * 1.4, '#fff4b0');
  }
  const ys = [ARENA.y + 130, ARENA.cy, ARENA.bottom - 130];
  for (const side of [0, 1]) {
    const bx = side ? ARENA.right : ARENA.x, dir = side ? -1 : 1;
    for (const y of ys) {
      poly(ctx, [bx, y - 42, bx + dir * 28, y - 28, bx + dir * 34, y, bx + dir * 28, y + 28, bx, y + 42], '#1f1d28', '#090b12', 3);
      const sx = bx + dir * 26;
      disc(ctx, sx, y, 56, radGrad(ctx, sx, y, 3, 56, [[0, `rgba(255,214,88,${0.56 * pl})`], [1, 'rgba(255,70,24,0)']]));
      disc(ctx, sx, y, 10, '#252634', '#e8a838', 2); disc(ctx, sx, y, 4.5 + Math.sin(f * 0.2 + y) * 1.2, '#fff2a6');
    }
    for (let k = 0; k < 2; k++) {
      ctx.strokeStyle = '#090b12'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(bx + dir * 18, ys[k] + 22); ctx.quadraticCurveTo(bx + dir * 48, (ys[k] + ys[k + 1]) * 0.5, bx + dir * 18, ys[k + 1] - 22); ctx.stroke();
      ctx.strokeStyle = '#8f6b3e'; ctx.lineWidth = 2.4; ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
    }
  }
}
