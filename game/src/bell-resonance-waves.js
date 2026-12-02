// Physical Resonant Bronze Bells, Harmonic Chain Lightning arcs, bullet-shatter waves, and slag quenching.
import { ARENA, BELL_ANCHORS } from './constants.js';
import { quenchSlagNear } from './molten-slag-hazards.js';

export function createArenaBells() {
  return BELL_ANCHORS.map((a, idx) => ({ id: a.id, idx, label: a.label, x: Math.round(ARENA.x + ARENA.w * a.rx), y: Math.round(ARENA.y + ARENA.h * a.ry), radius: 30, swing: 0, swingVel: 0, glow: 0, cooldown: 0, charge: 1 }));
}

export function updateBells(engine) {
  for (const b of engine.bells) {
    b.swingVel = (b.swingVel - b.swing * 0.14) * 0.88; b.swing += b.swingVel;
    if (b.glow > 0) b.glow = Math.max(0, b.glow - 0.022);
    if (b.cooldown > 0) b.cooldown--;
  }
  for (let i = engine.harmonicArcs.length - 1; i >= 0; i--) if (--engine.harmonicArcs[i].life <= 0) engine.harmonicArcs.splice(i, 1);
}

export function triggerBellHarmonicChain(engine, ox, oy, source = 'parry') {
  if (!engine.bells?.length) return { shattered: 0, quenched: 0 };
  const sorted = [...engine.bells].sort((a, b) => Math.hypot(a.x - ox, a.y - oy) - Math.hypot(b.x - ox, b.y - oy));
  const chain = sorted.slice(0, Math.min(sorted.length, 2 + (engine.mods?.chainBellBonus || 0) + (source === 'toll' ? 1 : 0)));
  const wR = Math.round((source === 'toll' ? 270 : 195) * (engine.mods?.waveRadiusMult || 1));
  const dmg = Math.round((source === 'toll' ? 75 : 44) * (engine.mods?.harmonicDmgMult || 1));
  let px = ox, py = oy, totS = 0, totQ = 0;

  for (let i = 0; i < chain.length; i++) {
    const b = chain[i]; b.swingVel = (i % 2 ? -1 : 1) * 0.36; b.glow = 1; b.cooldown = 28;
    engine.harmonicArcs.push({ x1: px, y1: py, x2: b.x, y2: b.y, life: 28 + i * 6, maxLife: 28 + i * 6, seed: (engine.frame * 31 + i * 97) >>> 0, width: source === 'toll' ? 6.5 : 5 });
    engine.rings.push({ x: b.x, y: b.y, r: 22, maxR: wR, color: '#ffd86b', life: 24 + i * 4, maxLife: 24 + i * 4, harmonic: true });
    for (const e of engine.enemies) if (pointToSegDist(e.x, e.y, px, py, b.x, b.y) <= e.radius + 26) engine.damageEnemy(e, dmg, true, 'HARMONIC ARC');
    if (engine.boss && pointToSegDist(engine.boss.x, engine.boss.y, px, py, b.x, b.y) <= engine.boss.radius + 28) engine.damageBoss(Math.round(dmg * 0.85), true);
    totS += shatterBulletsInWave(engine, b.x, b.y, wR); totQ += quenchSlagNear(engine, b.x, b.y, wR * 0.92);
    px = b.x; py = b.y;
  }
  totS += shatterBulletsInWave(engine, ox, oy, Math.round(wR * 0.72));
  totQ += quenchSlagNear(engine, ox, oy, Math.round(wR * 0.78));
  if (engine.mods?.waveTollBonus) engine.player.bellMeter = Math.min(100, engine.player.bellMeter + engine.mods.waveTollBonus);
  if (totS > 0) {
    const bonus = engine.addScore(Math.round(totS * 165 * (engine.mods?.shatterScoreMult || 1)));
    engine.spawnPopup(chain[0].x, chain[0].y - 38, `SHATTER ×${totS} +${bonus.toLocaleString()}`, '#ffe27a', 1.08, 'BELL HARMONIC CHAIN');
  }
  if (totQ > 0) { engine.audio.playQuench(); engine.spawnPopup(ox, oy + 34, 'SLAG QUENCHED · SAFE PATH!', '#64e8dc', 0.92); }
  engine.audio.playHarmonicChain(chain.length);
  return { shattered: totS, quenched: totQ, bells: chain.length };
}

export function shatterBulletsInWave(engine, cx, cy, r) {
  let n = 0;
  for (let i = engine.bullets.length - 1; i >= 0; i--) {
    const b = engine.bullets[i];
    if (!b.fromEnemy || Math.hypot(b.x - cx, b.y - cy) > r) continue;
    n++; engine.spawnParticles(b.x, b.y, 7, '#ffe073', 210, 4.2); engine.spawnParticles(b.x, b.y, 3, '#fff9db', 130, 2.5);
    engine.bullets.splice(i, 1);
  }
  return n;
}

export function pointToSegDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
  if (l2 < 1e-4) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
