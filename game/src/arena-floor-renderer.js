// Full-bleed midnight-obsidian bellfoundry floor, recessed glowing foundry magma grates, brass astrolabe & braziers.

import { ARENA, STAGE_H, STAGE_W } from './constants.js';
import { drawMoltenLanes, drawResonantBell } from './bell-and-molten-renderer.js';

export function drawFoundryArena(ctx, engine) {
  const bg = ctx.createRadialGradient(ARENA.cx, ARENA.cy, 60, ARENA.cx, ARENA.cy, 780);
  bg.addColorStop(0, '#1e253a'); bg.addColorStop(0.55, '#111626'); bg.addColorStop(1, '#080a12');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, STAGE_W, STAGE_H);

  ctx.save();
  ctx.fillStyle = '#210b08';
  ctx.fillRect(ARENA.x - 10, ARENA.y - 10, ARENA.w + 20, ARENA.h + 20);
  const lavaRim = ctx.createLinearGradient(ARENA.x, ARENA.y, ARENA.right, ARENA.bottom);
  lavaRim.addColorStop(0, '#ff6220'); lavaRim.addColorStop(0.5, '#ffb842'); lavaRim.addColorStop(1, '#e83e1c');
  ctx.strokeStyle = lavaRim; ctx.lineWidth = 4;
  ctx.strokeRect(ARENA.x - 4, ARENA.y - 4, ARENA.w + 8, ARENA.h + 8);

  ctx.beginPath(); ctx.rect(ARENA.x, ARENA.y, ARENA.w, ARENA.h); ctx.clip();
  const floorGrad = ctx.createRadialGradient(ARENA.cx, ARENA.cy - 10, 40, ARENA.cx, ARENA.cy, 680);
  floorGrad.addColorStop(0, '#232c44'); floorGrad.addColorStop(0.62, '#141a2b'); floorGrad.addColorStop(1, '#0c101c');
  ctx.fillStyle = floorGrad; ctx.fillRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);

  // Cathedral flagstone masonry with subtle bevel lighting.
  ctx.strokeStyle = 'rgba(7, 9, 16, 0.56)'; ctx.lineWidth = 1.5;
  const tileW = 76, tileH = 58;
  for (let row = 0, y = ARENA.y; y < ARENA.bottom; row++, y += tileH) {
    ctx.beginPath(); ctx.moveTo(ARENA.x, y); ctx.lineTo(ARENA.right, y); ctx.stroke();
    for (let x = ARENA.x + (row % 2) * (tileW * 0.5); x < ARENA.right; x += tileW) {
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + tileH); ctx.stroke();
    }
  }

  // Recessed glowing iron magma grate trenches along side walls.
  drawRecessedMagmaGrates(ctx, engine.frame);

  // Brass astrolabe, compass ticks & foundry floor harmonic conduits.
  ctx.save(); ctx.translate(ARENA.cx, ARENA.cy);
  ctx.strokeStyle = 'rgba(232, 168, 56, 0.25)'; ctx.lineWidth = 2;
  for (const r of [118, 224, 340]) { ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke(); }
  ctx.setLineDash([7, 9]); ctx.strokeStyle = 'rgba(255, 216, 107, 0.2)';
  ctx.beginPath(); ctx.arc(0, 0, 280, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * 214, Math.sin(a) * 214); ctx.lineTo(Math.cos(a) * 236, Math.sin(a) * 236); ctx.stroke();
  }
  ctx.restore();

  if (engine.bells.length >= 3) {
    ctx.strokeStyle = 'rgba(232, 168, 56, 0.28)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(engine.bells[0].x, engine.bells[0].y);
    ctx.lineTo(engine.bells[1].x, engine.bells[1].y); ctx.lineTo(engine.bells[2].x, engine.bells[2].y);
    ctx.closePath(); ctx.stroke();
  }

  drawMoltenLanes(ctx, engine);
  drawCornerBraziers(ctx, engine.frame);
  ctx.restore();

  ctx.strokeStyle = '#d99a32'; ctx.lineWidth = 3;
  ctx.strokeRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);
  for (const bell of engine.bells) drawResonantBell(ctx, bell, engine.frame);
}

function drawRecessedMagmaGrates(ctx, frame) {
  const pulse = 0.78 + Math.sin(frame * 0.06) * 0.16;
  const trenches = [
    { x: ARENA.x + 18, y: ARENA.cy - 145, w: 32, h: 290 },
    { x: ARENA.right - 50, y: ARENA.cy - 145, w: 32, h: 290 },
  ];
  for (const g of trenches) {
    // Warm floor glow bleeding around recessed iron trench.
    const glow = ctx.createRadialGradient(g.x + g.w * 0.5, g.y + g.h * 0.5, 10, g.x + g.w * 0.5, g.y + g.h * 0.5, 130);
    glow.addColorStop(0, `rgba(255, 118, 36, ${0.28 * pulse})`);
    glow.addColorStop(1, 'rgba(255, 92, 28, 0)');
    ctx.fillStyle = glow; ctx.fillRect(g.x - 90, g.y - 60, g.w + 180, g.h + 120);

    // Recessed bezel + incandescent magma bed beneath bars.
    ctx.fillStyle = '#090b12'; ctx.fillRect(g.x - 4, g.y - 4, g.w + 8, g.h + 8);
    const lg = ctx.createLinearGradient(g.x, g.y, g.x + g.w, g.y);
    lg.addColorStop(0, '#a82210'); lg.addColorStop(0.5, `rgba(255, 206, 76, ${0.85 * pulse})`); lg.addColorStop(1, '#a82210');
    ctx.fillStyle = lg; ctx.fillRect(g.x, g.y, g.w, g.h);

    // Wrought-iron grate ribs.
    ctx.strokeStyle = '#181e2c'; ctx.lineWidth = 4;
    ctx.strokeRect(g.x, g.y, g.w, g.h);
    ctx.beginPath(); ctx.moveTo(g.x + g.w * 0.5, g.y); ctx.lineTo(g.x + g.w * 0.5, g.y + g.h); ctx.stroke();
    ctx.lineWidth = 3;
    for (let y = g.y + 18; y < g.y + g.h; y += 18) {
      ctx.beginPath(); ctx.moveTo(g.x, y); ctx.lineTo(g.x + g.w, y); ctx.stroke();
    }
  }
}

function drawCornerBraziers(ctx, frame) {
  const corners = [
    [ARENA.x + 20, ARENA.y + 20], [ARENA.right - 20, ARENA.y + 20],
    [ARENA.x + 20, ARENA.bottom - 20], [ARENA.right - 20, ARENA.bottom - 20],
  ];
  for (const [cx, cy] of corners) {
    const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, 62);
    glow.addColorStop(0, 'rgba(255, 204, 78, 0.55)');
    glow.addColorStop(0.5, 'rgba(255, 92, 30, 0.22)');
    glow.addColorStop(1, 'rgba(255, 92, 30, 0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#232836'; ctx.strokeStyle = '#e8a838'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffdf78';
    ctx.beginPath(); ctx.arc(cx, cy, 6 + Math.sin(frame * 0.16 + cx) * 1.4, 0, Math.PI * 2); ctx.fill();
  }
}
