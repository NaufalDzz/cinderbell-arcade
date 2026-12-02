// Graze Overdrive ring, Heat multiplier escalation (x1.0 -> x8.0), combo decay, and magnetic Gold Ingots.

import { ARENA, PLAYER_CFG } from './constants.js';
import { pointToSegDist } from './bell-resonance-waves.js';

export function spawnIngot(engine, x, y, value = 450) {
  engine.ingots.push({
    x: Math.max(ARENA.x + 28, Math.min(ARENA.right - 28, x)),
    y: Math.max(ARENA.y + 28, Math.min(ARENA.bottom - 28, y)),
    value,
    life: 440,
    bob: engine.rng() * Math.PI * 2,
  });
}

export function triggerGraze(engine, srcX, srcY, label = 'GRAZE') {
  const p = engine.player;
  p.grazes++;
  const heatGain = 0.24 * (engine.mods?.grazeHeatScale || 1.0);
  p.heat = Math.min(PLAYER_CFG.maxHeat, +(p.heat + heatGain).toFixed(2));
  p.peakHeat = Math.max(p.peakHeat, p.heat);
  p.wavePeakHeat = Math.max(p.wavePeakHeat, p.heat);
  p.bellMeter = Math.min(100, p.bellMeter + (2.5 + (engine.mods?.sparkSiphon || 0)) * (engine.mods?.bellGainMult || 1.0));
  p.chainTimer = Math.round(PLAYER_CFG.chainDecayFrames * (engine.mods?.chainDecayScale || 1.0));

  const pts = engine.addScore(135);
  engine.grazeArcs.push({ x1: p.x, y1: p.y, x2: srcX, y2: srcY, life: 13, maxLife: 13 });
  engine.spawnParticles(p.x, p.y, 4, '#64f0e4', 145, 3);
  engine.audio.playGraze();

  if (p.grazes % 3 === 0) {
    spawnIngot(engine, p.x + (engine.rng() - 0.5) * 34, p.y + (engine.rng() - 0.5) * 34, 520);
  }
  if (p.grazes % 2 === 1) {
    engine.spawnPopup(p.x, p.y - 30, `${label} +${pts.toLocaleString()}`, '#64f0e4', 0.86, `×${p.heat.toFixed(1)} HEAT`);
  }
}

export function updateGrazeAndIngots(engine) {
  const p = engine.player;
  const grazeR = PLAYER_CFG.grazeRadius + (engine.mods?.grazeBonusPx || 0);

  // Decay chain and slowly cool Heat when inactive.
  if (p.chainTimer > 0) {
    p.chainTimer--;
  } else {
    if (p.chain > 1) p.chain = Math.max(1, p.chain - 1);
    if (p.heat > 1.0) p.heat = Math.max(1.0, +(p.heat - 0.008).toFixed(2));
  }

  // Bullet graze check.
  for (const b of engine.bullets) {
    if (!b.fromEnemy || b.grazed) continue;
    const d = Math.hypot(b.x - p.x, b.y - p.y);
    if (d <= grazeR + b.r && d > PLAYER_CFG.radius + b.r) {
      b.grazed = true;
      triggerGraze(engine, b.x, b.y, 'GRAZE');
    }
  }

  // Beam graze check.
  for (const bm of engine.beams) {
    if (!bm.active || bm.grazeCd > 0) continue;
    const d = pointToSegDist(p.x, p.y, bm.x1, bm.y1, bm.x2, bm.y2);
    if (d <= grazeR + 12 && d > PLAYER_CFG.radius + 8) {
      bm.grazeCd = 20;
      triggerGraze(engine, (bm.x1 + bm.x2) * 0.5, (bm.y1 + bm.y2) * 0.5, 'BEAM GRAZE');
    }
  }

  // Magnetic Gold Ingot pull & collection.
  const pullR = 115 * (engine.mods?.magnetMult || 1.0);
  for (let i = engine.ingots.length - 1; i >= 0; i--) {
    const ig = engine.ingots[i];
    ig.bob += 0.12;
    if (--ig.life <= 0) { engine.ingots.splice(i, 1); continue; }
    const dx = p.x - ig.x, dy = p.y - ig.y;
    const d = Math.hypot(dx, dy);
    if (d < pullR && d > 1) {
      const pull = Math.min(11, 2.8 + (pullR - d) * 0.06);
      ig.x += (dx / d) * pull;
      ig.y += (dy / d) * pull;
    }
    if (d <= PLAYER_CFG.radius + 16) {
      const pts = engine.addScore(Math.round(ig.value * (engine.mods?.ingotBonus || 1.0)));
      engine.spawnParticles(ig.x, ig.y, 6, '#ffe073', 150, 3);
      engine.spawnPopup(ig.x, ig.y - 16, `+${pts.toLocaleString()}`, '#ffd86b', 0.88);
      engine.audio.playIngot();
      engine.ingots.splice(i, 1);
    }
  }
}
