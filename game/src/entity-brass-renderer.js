// Sculpted high-contrast hand-inked silhouettes with warm rim-lights for Bellsmith, 8 enemies, and 3 bosses.

import { PLAYER_CFG } from './constants.js';

export function drawPlayer(ctx, engine) {
  const p = engine.player;
  for (const a of engine.afterimages) {
    ctx.save(); ctx.globalAlpha = (a.life / a.maxLife) * 0.45; ctx.fillStyle = '#42e0d2';
    ctx.beginPath(); ctx.arc(a.x, a.y, 18, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  const grazeR = PLAYER_CFG.grazeRadius + (engine.mods?.grazeBonusPx || 0);
  ctx.save(); ctx.strokeStyle = p.heat >= 4 ? 'rgba(66,224,210,.6)' : 'rgba(66,224,210,.32)';
  ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(p.x, p.y, grazeR, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); ctx.restore();

  if (p.scarf?.length > 1) {
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#090b12'; ctx.lineWidth = 15;
    ctx.beginPath(); ctx.moveTo(p.scarf[0].x, p.scarf[0].y);
    for (let i = 1; i < p.scarf.length; i++) ctx.lineTo(p.scarf[i].x, p.scarf[i].y);
    ctx.stroke(); ctx.strokeStyle = '#e63c2b'; ctx.lineWidth = 9; ctx.stroke(); ctx.restore();
  }
  if (p.strikeActive > 0) {
    const halfArc = (PLAYER_CFG.strikeArc + (engine.mods?.strikeArcBonus || 0)) * 0.46, prog = p.strikeActive / PLAYER_CFG.strikeActiveFrames;
    ctx.save(); ctx.translate(p.x, p.y);
    ctx.strokeStyle = `rgba(255,220,96,${0.34 * prog})`; ctx.lineWidth = 22;
    ctx.beginPath(); ctx.arc(0, 0, PLAYER_CFG.strikeRange - 12, p.strikeAngle - halfArc, p.strikeAngle + halfArc); ctx.stroke();
    ctx.strokeStyle = '#fff6c8'; ctx.lineWidth = 5 * prog + 2.5;
    ctx.beginPath(); ctx.arc(0, 0, PLAYER_CFG.strikeRange - 2, p.strikeAngle - halfArc, p.strikeAngle + halfArc); ctx.stroke(); ctx.restore();
  }

  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.aimAngle);
  const rim = ctx.createRadialGradient(0, 0, 8, 0, 0, 38);
  rim.addColorStop(0, 'rgba(255,230,128,.58)'); rim.addColorStop(1, 'rgba(255,230,128,0)');
  ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = '#090b12'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(4, 11); ctx.lineTo(42, 18); ctx.stroke();
  ctx.strokeStyle = '#e5a432'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#ffdf78'; ctx.strokeStyle = '#090b12'; ctx.lineWidth = 2.8;
  ctx.beginPath(); ctx.roundRect(29, 3, 18, 30, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.fillRect(42, 7, 4, 22);

  ctx.fillStyle = '#323f57'; ctx.strokeStyle = '#090b12'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(-4, -18, 12, 8, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(-4, 18, 12, 8, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ffd86b'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(-4, -18, 7, -1.2, 1.2); ctx.stroke();
  ctx.beginPath(); ctx.arc(-4, 18, 7, -1.2, 1.2); ctx.stroke();

  ctx.fillStyle = p.invulnFrames > 0 && Math.floor(engine.frame / 3) % 2 ? '#fff' : '#f7c24a';
  ctx.strokeStyle = '#090b12'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.arc(0, 0, PLAYER_CFG.drawRadius + 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff3b8'; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(-4, -7); ctx.lineTo(-4, 7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#151b29'; ctx.beginPath(); ctx.arc(6, 0, 11.5, -0.95, 0.95); ctx.fill();
  ctx.fillStyle = '#fff9de'; ctx.beginPath(); ctx.arc(11, -4.4, 3, 0, Math.PI * 2); ctx.arc(11, 4.4, 3, 0, Math.PI * 2); ctx.fill();
  if (p.amberWardReady) { ctx.strokeStyle = '#8db4ff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore();
}

export function drawEnemy(ctx, e) {
  ctx.save(); ctx.translate(e.x, e.y);
  const col = e.flash > 0 ? '#fff' : e.color, acc = e.flash > 0 ? '#fff6c2' : e.accent;
  ctx.strokeStyle = '#090b12'; ctx.lineWidth = 3;
  ctx.fillStyle = 'rgba(255,168,72,.16)'; ctx.beginPath(); ctx.arc(0, 0, e.radius + 9, 0, Math.PI * 2); ctx.fill();

  if (e.type === 'spindle_turret') {
    ctx.rotate(e.spin); ctx.fillStyle = col; ctx.beginPath();
    for (let i = 0; i < 12; i++) { const r = i % 2 === 0 ? e.radius + 4 : e.radius * 0.62, a = (i / 12) * Math.PI * 2; i === 0 ? ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (e.type === 'anvil_crusher') {
    ctx.rotate(e.angle); ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(-22, -18); ctx.lineTo(18, -22); ctx.lineTo(28, 0); ctx.lineTo(18, 22); ctx.lineTo(-22, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = e.armorCracked ? '#ff5938' : acc; ctx.fillRect(-10, -11, 22, 22); ctx.strokeRect(-10, -11, 22, 22);
    if (!e.armorCracked) {
      ctx.rotate(-e.angle); ctx.fillStyle = '#0c101a'; ctx.fillRect(-24, -e.radius - 18, 48, 13);
      ctx.strokeStyle = '#ffd86b'; ctx.lineWidth = 1.4; ctx.strokeRect(-24, -e.radius - 18, 48, 13);
      ctx.fillStyle = '#ffd86b'; ctx.font = '800 9px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('ARMOR', 0, -e.radius - 8);
    }
  } else if (e.type === 'furnace_hound') {
    ctx.rotate(e.angle); ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(24, 0); ctx.lineTo(-10, -18); ctx.lineTo(-20, -8); ctx.lineTo(-14, 0); ctx.lineTo(-20, 8); ctx.lineTo(-10, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(8, -5, 3.2, 0, Math.PI * 2); ctx.arc(8, 5, 3.2, 0, Math.PI * 2); ctx.fill();
  } else if (e.type === 'cinder_mortar') {
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-18, -16, 36, 32, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (e.type === 'bellows_twin') {
    ctx.rotate(e.angle); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(-9, 0, 11, 0, Math.PI * 2); ctx.arc(9, 0, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = acc; ctx.fillRect(-6, -4, 12, 8);
  } else {
    ctx.rotate(e.angle); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, e.radius + 2, e.radius * 0.82, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(7, 0, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

export function drawBoss(ctx, b, frame) {
  if (!b || b.hp <= 0) return;
  ctx.save(); ctx.translate(b.x, b.y);
  const aura = ctx.createRadialGradient(0, 0, 22, 0, 0, b.radius + 78);
  aura.addColorStop(0, b.crackedFrames > 0 ? 'rgba(255,226,108,.56)' : 'rgba(255,96,32,.48)');
  aura.addColorStop(0.6, 'rgba(255,76,24,.16)'); aura.addColorStop(1, 'rgba(255,76,24,0)');
  ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(0, 0, b.radius + 78, 0, Math.PI * 2); ctx.fill();

  const flash = b.flash > 0, sway = Math.sin(frame * 0.08) * 5;
  ctx.strokeStyle = '#090b12'; ctx.lineWidth = 3.8;
  ctx.fillStyle = '#252d40';
  ctx.fillRect(-66, -74, 132, 13); ctx.strokeRect(-66, -74, 132, 13);
  ctx.fillRect(-40, -92, 20, 28); ctx.strokeRect(-40, -92, 20, 28);
  ctx.fillRect(20, -92, 20, 28); ctx.strokeRect(20, -92, 20, 28);
  ctx.fillStyle = '#ff9432'; ctx.fillRect(-35, -94, 10, 5); ctx.fillRect(25, -94, 10, 5);

  for (const sgn of [-1, 1]) {
    ctx.save(); ctx.translate(sgn * 66, 2 + sway * sgn);
    ctx.fillStyle = flash ? '#fff' : '#323e54';
    ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(sgn * 26, -18); ctx.lineTo(sgn * 22, 34); ctx.lineTo(-sgn * 10, 38); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#e8a838'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(sgn * 18, -12); ctx.stroke();
    ctx.strokeStyle = '#090b12'; ctx.lineWidth = 3;
    ctx.fillStyle = '#ff6a22'; ctx.beginPath(); ctx.arc(sgn * 8, 42, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff3b8'; ctx.beginPath(); ctx.arc(sgn * 8, 42, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }

  const bodyG = ctx.createLinearGradient(-72, -66, 72, 46);
  bodyG.addColorStop(0, flash ? '#fff' : '#ffe082'); bodyG.addColorStop(0.35, flash ? '#fff2b0' : '#d68928');
  bodyG.addColorStop(0.75, '#7c3f18'); bodyG.addColorStop(1, '#2b1810');
  ctx.fillStyle = bodyG; ctx.strokeStyle = '#090b12'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-36, -66); ctx.quadraticCurveTo(0, -82, 36, -66);
  ctx.quadraticCurveTo(68, -22, 76, 36); ctx.lineTo(-76, 36); ctx.quadraticCurveTo(-68, -22, -36, -66); ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-58, -8); ctx.lineTo(58, -8); ctx.moveTo(-68, 22); ctx.lineTo(68, 22); ctx.stroke();
  ctx.fillStyle = '#10141f'; ctx.strokeStyle = '#090b12'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-42, -44, 84, 24, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffdf66';
  ctx.beginPath(); ctx.ellipse(-18, -32, 9, 6, -0.15, 0, Math.PI * 2); ctx.ellipse(18, -32, 9, 6, 0.15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff6822'; for (const rx of [-26, -9, 8, 25]) ctx.fillRect(rx - 3, -1, 6, 17);

  const cx = Math.sin(frame * 0.14) * 7;
  ctx.fillStyle = b.crackedFrames > 0 ? '#fff' : '#ff5e1c'; ctx.strokeStyle = '#090b12'; ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.arc(cx, 42, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff8cf'; ctx.beginPath(); ctx.arc(cx, 42, 10 + Math.sin(frame * 0.2) * 2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
