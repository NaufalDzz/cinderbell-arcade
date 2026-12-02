// Towering multi-segmented bosses: Clockwork Clapper Colossus (~1.22x gothic golem) & 6-Winged Crucible Seraph.
import { TAU, disc, linGrad, poly, radGrad, rrect, seg } from './canvas-primitives.js';

export function drawBoss(ctx, b, f) {
  if (!b || b.hp <= 0) return;
  ctx.save(); ctx.translate(b.x, b.y);
  if (b.id === 'crucible_seraph') drawSeraph(ctx, b, f); else drawColossus(ctx, b, f);
  ctx.restore();
}

function drawColossus(ctx, b, f) {
  const hpF = Math.max(0.05, b.hp / Math.max(1, b.maxHp)), fl = b.flash > 0, cr = b.crackedFrames > 0, sw = Math.sin(f * 0.07) * 5;
  ctx.scale(1.22, 1.22);
  disc(ctx, 0, 8, 128, radGrad(ctx, 0, 8, 22, 128, [[0, cr ? 'rgba(255,242,148,.62)' : 'rgba(255,126,36,.5)'], [0.55, 'rgba(255,78,24,.18)'], [1, 'rgba(255,60,20,0)']]));
  ctx.save(); ctx.translate(0, -18); ctx.rotate(f * 0.012);
  disc(ctx, 0, 0, 88, null, cr ? '#fff3a8' : '#e8a838', 5.5); disc(ctx, 0, 0, 76, null, 'rgba(255,216,107,.45)', 2);
  ctx.fillStyle = cr ? '#ffe680' : '#c47b24'; ctx.strokeStyle = '#090b12'; ctx.lineWidth = 2;
  for (let i = 0; i < 16; i++) { ctx.save(); ctx.rotate((i / 16) * TAU); ctx.fillRect(-5.5, -100, 11, 14); ctx.strokeRect(-5.5, -100, 11, 14); ctx.restore(); }
  ctx.restore();

  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(s * 74, -22 + sw * s);
    poly(ctx, [-s * 8, -36, s * 22, -40, s * 42, -14, s * 36, 18, s * 10, 26, -s * 12, 8], fl ? '#fff' : '#2f3548', '#090b12', 3.2);
    ctx.strokeStyle = '#ffd86b'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(s * 28, -12); ctx.lineTo(s * 26, 12); ctx.stroke();
    const cs = Math.sin(f * 0.1 + s) * 10, bx = s * 22 + cs, by = 68;
    for (let k = 0; k < 5; k++) { const t = k / 4; ctx.beginPath(); ctx.ellipse(s * 22 + cs * t * t, 18 + k * 10, 4.5, 6, 0, 0, TAU); ctx.strokeStyle = '#090b12'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = '#e0a23b'; ctx.lineWidth = 2; ctx.stroke(); }
    disc(ctx, bx, by, 28, radGrad(ctx, bx, by, 2, 28, [[0, '#fff9d0'], [0.48, '#ff7220'], [1, 'rgba(255,68,32,0)']]));
    poly(ctx, [bx, by - 16, bx + 14, by - 4, bx + 10, by + 13, bx, by + 18, bx - 10, by + 13, bx - 14, by - 4], '#252a3a', '#090b12', 2.8);
    disc(ctx, bx, by + 1, 6.5, '#ffe57a'); ctx.restore();
  }

  rrect(ctx, -72, -78, 144, 16, 4, '#252a3a', '#090b12', 3.2);
  for (const sx of [-48, 32]) {
    ctx.fillStyle = '#2e3346'; ctx.fillRect(sx, -104, 16, 30); ctx.strokeRect(sx, -104, 16, 30);
    ctx.fillStyle = '#ff9834'; ctx.fillRect(sx + 2, -106, 12, 6);
    disc(ctx, sx + 8, -112, 20, radGrad(ctx, sx + 8, -110, 2, 20, [[0, 'rgba(255,214,102,.65)'], [1, 'rgba(255,92,28,0)']]));
  }

  ctx.fillStyle = linGrad(ctx, -80, -72, 80, 52, [[0, fl ? '#fff' : '#ffe89c'], [0.3, fl ? '#fff3bd' : '#db8f28'], [0.7, '#6f3415'], [1, '#201214']]);
  ctx.strokeStyle = '#090b12'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-42, -68); ctx.quadraticCurveTo(0, -88, 42, -68); ctx.bezierCurveTo(66, -38, 78, 2, 84, 44);
  ctx.lineTo(66, 54); ctx.lineTo(-66, 54); ctx.lineTo(-84, 44); ctx.bezierCurveTo(-78, 2, -66, -38, -42, -68); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,232,144,.52)'; ctx.lineWidth = 2;
  for (const fx of [-50, -28, 28, 50]) { ctx.beginPath(); ctx.moveTo(fx * 0.65, -62); ctx.quadraticCurveTo(fx * 1.05, -8, fx * 1.28, 40); ctx.stroke(); }
  ctx.strokeStyle = '#ffd86b'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(-76, 36); ctx.quadraticCurveTo(0, 46, 76, 36); ctx.stroke();

  rrect(ctx, -38, -12, 76, 44, 10, '#15080a', '#090b12', 3);
  ctx.save(); ctx.beginPath(); ctx.roundRect(-36, -10, 72, 40, 8); ctx.clip();
  ctx.fillStyle = radGrad(ctx, 0, 14, 4, 42, [[0, '#fff'], [0.35, cr ? '#fff28c' : '#ffcf48'], [0.75, '#ff4d1c'], [1, '#7a1012']]);
  ctx.fillRect(-36, 30 - Math.max(10, Math.round(40 * hpF)), 72, 42);
  ctx.fillStyle = '#1d2230'; ctx.strokeStyle = '#e8a838'; ctx.lineWidth = 1.2;
  for (const rx of [-24, -8, 8, 24]) { ctx.fillRect(rx - 3.5, -12, 7, 44); ctx.strokeRect(rx - 3.5, -12, 7, 44); }
  ctx.restore();
  if (cr) { seg(ctx, -50, -24, -26, -6, '#fff9cc', 2.6); seg(ctx, -26, -6, -34, 14); seg(ctx, 48, -18, 24, 2); seg(ctx, 24, 2, 38, 22); }

  poly(ctx, [-50, -54, -28, -72, 0, -62, 28, -72, 50, -54, 38, -24, 0, -18, -38, -24], '#1e2434', '#090b12', 3.2);
  ctx.strokeStyle = '#ffd86b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-28, -68); ctx.lineTo(0, -56); ctx.lineTo(28, -68); ctx.stroke();
  for (const s of [-1, 1]) { poly(ctx, [s * 34, -46, s * 4, -38, s * 6, -30, s * 30, -34], '#090a12'); poly(ctx, [s * 28, -42, s * 8, -37, s * 10, -33, s * 25, -36], cr ? '#fff' : '#ffdf5e'); }

  const cx = Math.sin(f * 0.14) * 12;
  seg(ctx, 0, 36, cx, 64, '#090b12', 8); seg(ctx, 0, 36, cx, 64, '#c8842a', 3.5);
  disc(ctx, cx, 64, 21, radGrad(ctx, cx, 64, 3, 24, [[0, '#fff'], [0.45, cr ? '#fff4a8' : '#ffaa30'], [1, '#c92418']]), '#090b12', 3.5);
  disc(ctx, cx, 64, 13, null, '#fff5c8', 2);
}

function drawSeraph(ctx, b, f) {
  const fl = b.flash > 0, cr = b.crackedFrames > 0, flap = Math.sin(f * 0.09) * 0.08;
  disc(ctx, 0, 0, 148, radGrad(ctx, 0, 0, 16, 148, [[0, 'rgba(255,232,128,.62)'], [0.48, 'rgba(255,66,46,.32)'], [1, 'rgba(220,24,42,0)']]));
  ctx.save(); ctx.translate(0, -28); ctx.rotate(f * 0.015);
  disc(ctx, 0, 0, 68, null, '#ffd86b', 4); disc(ctx, 0, 0, 56, null, 'rgba(255,236,164,.55)', 2);
  for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate((i / 12) * TAU); poly(ctx, [-5, -66, 0, -90, 5, -66], i % 2 ? '#ff6434' : '#ffe888', '#090b12', 1.8); ctx.restore(); }
  ctx.restore();

  for (const s of [-1, 1]) {
    for (const [k, [len, oy, ang, c0, c1]] of [[172, -52, -0.34, '#ffe888', '#ff4c2e'], [148, -14, 0.04, '#ffd45e', '#e02838'], [120, 26, 0.42, '#ffae3c', '#9c1428']].entries()) {
      ctx.save(); ctx.translate(s * 26, oy); ctx.rotate(s * (ang + flap * (k + 1) * 0.5));
      poly(ctx, [0, -10, s * len, -34, s * len * 0.86, 8, s * len * 0.52, 20, s * 14, 14], linGrad(ctx, 0, 0, s * len, 0, [[0, fl ? '#fff' : c0], [0.55, c1], [1, '#4a0816']]), '#090b12', 3);
      seg(ctx, s * 12, -2, s * len * 0.88, -22, '#ffe588', 2); seg(ctx, s * 16, 6, s * len * 0.72, 4);
      ctx.restore();
    }
  }
  poly(ctx, [0, -76, 36, -34, 46, 12, 22, 66, 0, 86, -22, 66, -46, 12, -36, -34], linGrad(ctx, -44, -72, 44, 72, [[0, fl ? '#fff' : '#fff0a8'], [0.4, '#e6982c'], [0.85, '#6b1824'], [1, '#220b14']]), '#090b12', 3.8);
  disc(ctx, 0, 12, 26, '#1a080e', '#ffd86b', 3);
  disc(ctx, 0, 12, 19, radGrad(ctx, 0, 12, 2, 19, [[0, '#fff'], [0.45, cr ? '#6cf7ec' : '#ffe57a'], [0.82, '#ff4d22'], [1, '#7a0c18']]));
  disc(ctx, 0, 12, 13, null, '#fff8d4', 1.8);
  poly(ctx, [0, -78, 22, -52, 16, -24, 0, -16, -16, -24, -22, -52], '#1d1c2b', '#ffd86b', 2.4);
  for (const [ex, ey, er] of [[-8, -42, 3.2], [8, -42, 3.2], [0, -54, 3.8]]) disc(ctx, ex, ey, er, '#fff4a8');
}
