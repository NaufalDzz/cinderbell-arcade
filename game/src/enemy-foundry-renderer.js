// 8 illustrated multi-layer foundry enemy archetypes with layered bronze/iron silhouettes (ZERO box tooltips!).
import { disc, poly, radGrad } from './canvas-primitives.js';

export function drawEnemy(ctx, e, f = 0) {
  ctx.save(); ctx.translate(e.x, e.y);
  const fl = e.flash > 0, col = fl ? '#fff' : e.color, acc = fl ? '#fff6c2' : e.accent;
  ctx.fillStyle = 'rgba(4,6,12,.52)'; ctx.beginPath(); ctx.ellipse(0, 6, e.radius + 5, e.radius * 0.72, 0, 0, Math.PI * 2); ctx.fill();
  disc(ctx, 0, 0, e.radius + 14, radGrad(ctx, 0, 0, 4, e.radius + 14, [[0, 'rgba(255,156,56,.28)'], [1, 'rgba(255,100,36,0)']]));
  ctx.strokeStyle = '#090b12'; ctx.lineWidth = 2.8;

  if (e.type === 'spindle_turret') {
    ctx.rotate(e.spin + f * 0.01);
    for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.rotate((i * Math.PI) / 2);
      poly(ctx, [-5, -10, -8, -26, 0, -31, 8, -26, 5, -10], col, '#090b12', 2.6);
      disc(ctx, 0, -24, 3.2, '#ff6a22'); ctx.restore();
    }
    disc(ctx, 0, 0, 15, '#232b3e', '#090b12', 2.8); disc(ctx, 0, 0, 11, null, '#ffd86b', 2);
    poly(ctx, [0, -8, 7, 0, 0, 8, -7, 0], acc, '#090b12', 2);
  } else if (e.type === 'anvil_crusher') {
    ctx.rotate(e.angle);
    if (!e.armorCracked) {
      poly(ctx, [4, -29, 28, -20, 34, 0, 28, 20, 4, 29, 14, 15, 18, 0, 14, -15], fl ? '#fff' : '#d69732', '#090b12', 2.8);
      ctx.strokeStyle = '#fff3b8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(14, -21); ctx.lineTo(28, 0); ctx.lineTo(14, 21); ctx.stroke();
    }
    poly(ctx, [-24, -18, 12, -22, 24, 0, 12, 22, -24, 18, -18, 0], col, '#090b12', 2.8);
    poly(ctx, [-12, -10, 8, -7, 12, 0, 8, 7, -12, 10], e.armorCracked ? '#ff4a2e' : acc, '#090b12', 2.4);
    ctx.fillStyle = '#ff6822'; ctx.fillRect(-25, -13, 6, 8); ctx.fillRect(-25, 5, 6, 8);
    if (e.armorCracked) { ctx.strokeStyle = '#fff5a6'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-10, -14); ctx.lineTo(4, 2); ctx.lineTo(-6, 16); ctx.stroke(); }
  } else if (e.type === 'furnace_hound') {
    ctx.rotate(e.angle); const st = Math.sin(f * 0.25 + e.x) * 4; ctx.fillStyle = '#251a2b';
    for (const [lx, ly] of [[-12, -15 - st], [-12, 15 + st], [8, -14 + st], [8, 14 - st]]) { ctx.beginPath(); ctx.ellipse(lx, ly, 7, 4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    poly(ctx, [27, 0, 12, -12, -6, -16, -24, -7, -17, 0, -24, 7, -6, 16, 12, 12], col, '#090b12', 2.8);
    poly(ctx, [-16, 0, -4, -5, 8, 0, -4, 5], '#ff6824');
    disc(ctx, 13, -4.5, 2.8, acc); disc(ctx, 13, 4.5, 2.8, acc);
  } else if (e.type === 'cinder_mortar') {
    ctx.fillStyle = '#1f2534'; ctx.fillRect(-23, -20, 46, 9); ctx.strokeRect(-23, -20, 46, 9); ctx.fillRect(-23, 11, 46, 9); ctx.strokeRect(-23, 11, 46, 9);
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-18, -15, 36, 30, 8); ctx.fill(); ctx.stroke();
    disc(ctx, 0, 0, 12, '#1a0c0e', '#090b12', 2.6); disc(ctx, 0, 0, 7.5 + Math.sin(f * 0.18), acc); disc(ctx, 0, 0, 3.5, '#fff5c4');
  } else if (e.type === 'bellows_twin') {
    ctx.rotate(e.angle); ctx.strokeStyle = '#ffd86b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-12, -12); ctx.lineTo(Math.sin(f * 0.4) * 4, 0); ctx.lineTo(-12, 12); ctx.stroke();
    for (const s of [-1, 1]) { poly(ctx, [14, s * 10, -6, s * 20, -16, s * 12, -10, s * 4], col, '#090b12', 2.6); disc(ctx, -4, s * 12, 4.5, acc); }
  } else if (e.type === 'quench_wisp') {
    const b = Math.sin(f * 0.2 + e.x) * 3;
    disc(ctx, 0, b, 19, 'rgba(86,210,255,.32)');
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -17 + b); ctx.quadraticCurveTo(14, b, 0, 16 + b); ctx.quadraticCurveTo(-14, b, 0, -17 + b); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#ffd86b'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-11, -7 + b); ctx.lineTo(11, -7 + b); ctx.moveTo(-11, 7 + b); ctx.lineTo(11, 7 + b); ctx.stroke();
    disc(ctx, 0, b, 5, acc);
  } else if (e.type === 'crucible_pot') {
    disc(ctx, 0, 0, 19, col, '#090b12', 2.8); disc(ctx, 0, 0, 14, null, '#ffd86b', 2.4); disc(ctx, 0, 0, 8 + Math.sin(f * 0.22) * 1.5, acc);
  } else {
    ctx.rotate(e.angle); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 18, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(10, 0); ctx.stroke();
    const w = Math.sin(f * 0.25) * 2;
    poly(ctx, [15, -7, 24, -4 + w, 14, -2], acc, '#090b12', 2); poly(ctx, [15, 7, 24, 4 - w, 14, 2], acc, '#090b12', 2);
  }
  ctx.restore();
}
