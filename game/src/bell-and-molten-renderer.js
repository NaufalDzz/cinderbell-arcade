// High-craft Molten Crucible trenches with flowing magma currents & basalt edge crusts, quenched bridges, Bronze Bells.

export function drawMoltenLanes(ctx, engine) {
  for (const lane of engine.moltenLanes) {
    ctx.save();
    if (lane.telegraph > 0) {
      const p = 1 - lane.telegraph / Math.max(1, lane.maxTelegraph);
      ctx.fillStyle = `rgba(255, 88, 32, ${0.12 + p * 0.22})`; ctx.fillRect(lane.x, lane.y, lane.w, lane.h);
      ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 2.5; ctx.setLineDash([12, 8]);
      ctx.strokeRect(lane.x, lane.y, lane.w, lane.h); ctx.setLineDash([]);
      const lx = lane.labelX ?? (lane.x + lane.w * 0.5), ly = lane.y + lane.h * 0.5;
      ctx.fillStyle = 'rgba(11, 14, 24, 0.88)'; ctx.fillRect(lx - 92, ly - 11, 184, 22);
      ctx.strokeStyle = '#ff8a3d'; ctx.lineWidth = 1.4; ctx.strokeRect(lx - 92, ly - 11, 184, 22);
      ctx.fillStyle = '#ffe588'; ctx.font = '900 11px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('▲ MOLTEN POUR INCOMING', lx, ly + 4);
      ctx.restore(); continue;
    }

    const spill = 22;
    const spG = lane.orient === 'horizontal'
      ? ctx.createLinearGradient(lane.x, lane.y - spill, lane.x, lane.y + lane.h + spill)
      : ctx.createLinearGradient(lane.x - spill, lane.y, lane.x + lane.w + spill, lane.y);
    spG.addColorStop(0, 'rgba(255, 92, 28, 0)'); spG.addColorStop(0.22, 'rgba(255, 92, 28, 0.25)');
    spG.addColorStop(0.5, 'rgba(255, 160, 44, 0.32)'); spG.addColorStop(0.78, 'rgba(255, 92, 28, 0.25)');
    spG.addColorStop(1, 'rgba(255, 92, 28, 0)');
    ctx.fillStyle = spG;
    ctx.fillRect(lane.x - (lane.orient === 'vertical' ? spill : 0), lane.y - (lane.orient === 'horizontal' ? spill : 0),
      lane.w + (lane.orient === 'vertical' ? spill * 2 : 0), lane.h + (lane.orient === 'horizontal' ? spill * 2 : 0));

    // Dark riveted forged-iron trench channel walls.
    ctx.fillStyle = '#180d0e'; ctx.fillRect(lane.x - 4, lane.y - 4, lane.w + 8, lane.h + 8);
    ctx.strokeStyle = '#4e2a20'; ctx.lineWidth = 2; ctx.strokeRect(lane.x - 4, lane.y - 4, lane.w + 8, lane.h + 8);

    const mg = lane.orient === 'horizontal'
      ? ctx.createLinearGradient(lane.x, lane.y, lane.x, lane.y + lane.h)
      : ctx.createLinearGradient(lane.x, lane.y, lane.x + lane.w, lane.y);
    mg.addColorStop(0, '#5a1109'); mg.addColorStop(0.16, '#c22912'); mg.addColorStop(0.36, '#ff6a1c');
    mg.addColorStop(0.5, '#ffe884'); mg.addColorStop(0.64, '#ff6a1c'); mg.addColorStop(0.84, '#c22912'); mg.addColorStop(1, '#5a1109');
    ctx.fillStyle = mg; ctx.fillRect(lane.x, lane.y, lane.w, lane.h);

    // Organic incandescent magma current ribbons + jagged dark basalt bank crust along channel walls!
    ctx.save(); ctx.beginPath(); ctx.rect(lane.x, lane.y, lane.w, lane.h); ctx.clip();
    drawMagmaCurrents(ctx, lane);

    for (const q of lane.quenchedZones) {
      ctx.fillStyle = '#1b2436'; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#38d8cb'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(q.x, q.y, q.r - 2, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(100, 240, 228, 0.46)'; ctx.lineWidth = 1.6;
      for (let k = 0; k < 5; k++) {
        const a = k * 1.25 + 0.3;
        ctx.beginPath(); ctx.moveTo(q.x + Math.cos(a) * 10, q.y + Math.sin(a) * 10);
        ctx.lineTo(q.x + Math.cos(a + 0.18) * (q.r * 0.6), q.y + Math.sin(a + 0.18) * (q.r * 0.6));
        ctx.lineTo(q.x + Math.cos(a - 0.1) * (q.r * 0.9), q.y + Math.sin(a - 0.1) * (q.r * 0.9)); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(170, 255, 248, 0.15)';
      ctx.beginPath(); ctx.arc(q.x - q.r * 0.42, q.y - 8, 16, 0, Math.PI * 2);
      ctx.arc(q.x + q.r * 0.44, q.y + 6, 14, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore(); ctx.restore();
  }
}

function drawMagmaCurrents(ctx, lane) {
  const horiz = lane.orient === 'horizontal';
  const span = horiz ? lane.w : lane.h, thick = horiz ? lane.h : lane.w;
  // Jagged dark cooled crust clinging along both channel walls.
  ctx.fillStyle = 'rgba(34, 10, 8, 0.62)';
  for (const side of [0, 1]) {
    ctx.beginPath();
    if (horiz) {
      ctx.moveTo(lane.x, lane.y + side * thick);
      for (let s = 0; s <= span; s += 28) {
        const depth = 4 + (Math.sin(s * 0.08 + side * 3.1) * 0.5 + 0.5) * 9;
        ctx.lineTo(lane.x + s, lane.y + (side === 0 ? depth : thick - depth));
      }
      ctx.lineTo(lane.x + span, lane.y + side * thick);
    } else {
      ctx.moveTo(lane.x + side * thick, lane.y);
      for (let s = 0; s <= span; s += 28) {
        const depth = 4 + (Math.sin(s * 0.08 + side * 3.1) * 0.5 + 0.5) * 9;
        ctx.lineTo(lane.x + (side === 0 ? depth : thick - depth), lane.y + s);
      }
      ctx.lineTo(lane.x + side * thick, lane.y + span);
    }
    ctx.closePath(); ctx.fill();
  }
  // Flowing bright incandescent white-gold magma ribbons down the center.
  for (let r = 0; r < 2; r++) {
    ctx.strokeStyle = r === 0 ? 'rgba(255, 252, 224, 0.85)' : 'rgba(255, 214, 102, 0.58)';
    ctx.lineWidth = r === 0 ? 2.4 : 1.6;
    ctx.beginPath();
    for (let s = 0; s <= span; s += 22) {
      const off = Math.sin(s * 0.032 + lane.flowPhase + r * 2.1) * (thick * 0.16) + (r === 0 ? -3 : 5);
      const x = horiz ? lane.x + s : lane.x + thick * 0.5 + off;
      const y = horiz ? lane.y + thick * 0.5 + off : lane.y + s;
      if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

export function drawResonantBell(ctx, bell, frame) {
  ctx.save(); ctx.translate(bell.x, bell.y);
  const haloR = 50 + bell.glow * 42;
  const g = ctx.createRadialGradient(0, 0, 8, 0, 0, haloR);
  g.addColorStop(0, `rgba(255, 232, 128, ${0.38 + bell.glow * 0.56})`);
  g.addColorStop(0.55, `rgba(232, 168, 56, ${0.15 + bell.glow * 0.32})`); g.addColorStop(1, 'rgba(232, 168, 56, 0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, haloR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = bell.glow > 0.2 ? '#fff0a8' : 'rgba(232, 168, 56, 0.68)';
  ctx.lineWidth = bell.glow > 0.2 ? 3 : 2; ctx.beginPath(); ctx.arc(0, 0, 35, 0, Math.PI * 2); ctx.stroke();

  ctx.rotate(bell.swing);
  ctx.fillStyle = '#2d3548'; ctx.strokeStyle = '#090b12'; ctx.lineWidth = 2.6;
  ctx.fillRect(-16, -32, 32, 8); ctx.strokeRect(-16, -32, 32, 8);
  const bg = ctx.createLinearGradient(-24, -26, 24, 20);
  bg.addColorStop(0, bell.glow > 0.2 ? '#fff6c4' : '#f7ca62'); bg.addColorStop(0.5, '#c98624'); bg.addColorStop(1, '#54320e');
  ctx.fillStyle = bg; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-11, -24); ctx.quadraticCurveTo(0, -30, 11, -24);
  ctx.quadraticCurveTo(19, -6, 26, 15); ctx.lineTo(-26, 15); ctx.quadraticCurveTo(-19, -6, -11, -24); ctx.closePath();
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffe588'; ctx.fillRect(-20, 6, 40, 4);
  ctx.fillStyle = bell.glow > 0.2 ? '#ffffff' : '#ffcf5c';
  ctx.beginPath(); ctx.arc(Math.sin(frame * 0.15) * bell.glow * 4, 18, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}
