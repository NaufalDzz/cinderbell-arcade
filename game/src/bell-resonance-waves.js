// Physical Resonant Bronze Bells, Harmonic Chain Lightning arcs, bullet-shatter waves, and slag quenching.

import { ARENA, BELL_ANCHORS } from './constants.js';
import { quenchSlagNear } from './molten-slag-hazards.js';

export function createArenaBells() {
  return BELL_ANCHORS.map((a, idx) => ({
    id: a.id,
    idx,
    label: a.label,
    x: Math.round(ARENA.x + ARENA.w * a.rx),
    y: Math.round(ARENA.y + ARENA.h * a.ry),
    radius: 30,
    swing: 0,
    swingVel: 0,
    glow: 0,
    cooldown: 0,
    charge: 1,
  }));
}

export function updateBells(engine) {
  for (const bell of engine.bells) {
    bell.swingVel += -bell.swing * 0.14;
    bell.swingVel *= 0.88;
    bell.swing += bell.swingVel;
    if (bell.glow > 0) bell.glow = Math.max(0, bell.glow - 0.022);
    if (bell.cooldown > 0) bell.cooldown--;
  }
  for (let i = engine.harmonicArcs.length - 1; i >= 0; i--) {
    if (--engine.harmonicArcs[i].life <= 0) engine.harmonicArcs.splice(i, 1);
  }
}

export function triggerBellHarmonicChain(engine, originX, originY, source = 'parry') {
  if (!engine.bells || engine.bells.length === 0) return { shattered: 0, quenched: 0 };
  const sorted = [...engine.bells].sort(
    (a, b) => Math.hypot(a.x - originX, a.y - originY) - Math.hypot(b.x - originX, b.y - originY),
  );
  const hops = Math.min(sorted.length, 2 + (engine.mods?.chainBellBonus || 0) + (source === 'toll' ? 1 : 0));
  const chain = sorted.slice(0, hops);
  const waveRadius = Math.round((source === 'toll' ? 270 : 195) * (engine.mods?.waveRadiusMult || 1.0));
  const arcDmg = Math.round((source === 'toll' ? 75 : 44) * (engine.mods?.harmonicDmgMult || 1.0));

  let prevX = originX, prevY = originY;
  let totalShattered = 0, totalQuenched = 0;

  for (let i = 0; i < chain.length; i++) {
    const bell = chain[i];
    bell.swingVel = (i % 2 === 0 ? 1 : -1) * 0.36;
    bell.glow = 1.0;
    bell.cooldown = 28;

    engine.harmonicArcs.push({
      x1: prevX, y1: prevY, x2: bell.x, y2: bell.y,
      life: 28 + i * 6, maxLife: 28 + i * 6,
      seed: (engine.frame * 31 + i * 97) >>> 0,
      width: source === 'toll' ? 6.5 : 5.0,
    });
    engine.rings.push({
      x: bell.x, y: bell.y, r: 22, maxR: waveRadius,
      color: '#ffd86b', life: 24 + i * 4, maxLife: 24 + i * 4, harmonic: true,
    });

    // Damage enemies caught along the lightning chord between prev -> bell.
    for (const e of engine.enemies) {
      if (pointToSegDist(e.x, e.y, prevX, prevY, bell.x, bell.y) <= e.radius + 26) {
        engine.damageEnemy(e, arcDmg, true, 'HARMONIC ARC');
      }
    }
    if (engine.boss && pointToSegDist(engine.boss.x, engine.boss.y, prevX, prevY, bell.x, bell.y) <= engine.boss.radius + 28) {
      engine.damageBoss(Math.round(arcDmg * 0.85), true);
    }

    // Shatter nearby enemy bullets into golden score-sparks.
    totalShattered += shatterBulletsInWave(engine, bell.x, bell.y, waveRadius);
    // Quench glowing molten slag lanes within the bell's harmonic wave.
    totalQuenched += quenchSlagNear(engine, bell.x, bell.y, waveRadius * 0.92);

    prevX = bell.x;
    prevY = bell.y;
  }

  // Also shatter bullets immediately around the parry epicenter.
  totalShattered += shatterBulletsInWave(engine, originX, originY, Math.round(waveRadius * 0.72));
  totalQuenched += quenchSlagNear(engine, originX, originY, Math.round(waveRadius * 0.78));

  if (engine.mods?.waveTollBonus) {
    engine.player.bellMeter = Math.min(100, engine.player.bellMeter + engine.mods.waveTollBonus);
  }
  if (totalShattered > 0) {
    const bonus = engine.addScore(Math.round(totalShattered * 165 * (engine.mods?.shatterScoreMult || 1.0)));
    engine.spawnPopup(chain[0].x, chain[0].y - 38, `SHATTER ×${totalShattered} +${bonus.toLocaleString()}`, '#ffe27a', 1.08, 'BELL HARMONIC CHAIN');
  }
  if (totalQuenched > 0) {
    engine.audio.playQuench();
    engine.spawnPopup(originX, originY + 34, 'SLAG QUENCHED · SAFE PATH!', '#64e8dc', 0.92);
  }
  engine.audio.playHarmonicChain(chain.length);
  return { shattered: totalShattered, quenched: totalQuenched, bells: chain.length };
}

export function shatterBulletsInWave(engine, cx, cy, radius) {
  let count = 0;
  for (let i = engine.bullets.length - 1; i >= 0; i--) {
    const b = engine.bullets[i];
    if (!b.fromEnemy) continue;
    if (Math.hypot(b.x - cx, b.y - cy) <= radius) {
      count++;
      engine.spawnParticles(b.x, b.y, 7, '#ffe073', 210, 4.2);
      engine.spawnParticles(b.x, b.y, 3, '#fff9db', 130, 2.5);
      engine.bullets.splice(i, 1);
    }
  }
  return count;
}

export function pointToSegDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const l2 = dx * dx + dy * dy;
  if (l2 < 1e-4) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}
