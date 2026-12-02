// Dynamic Molten Crucible Floor Lanes that physically reshape safe ground and quench into basalt bridges.

import { ARENA } from './constants.js';
import { triggerGraze } from './graze-overdrive-heat.js';
import { hurtPlayer } from './parry-bolts-and-deflection.js';

export function spawnMoltenLane(engine, opts = {}) {
  const orient = opts.orient || (engine.rng() < 0.55 ? 'horizontal' : 'vertical');
  const width = opts.width || 66;
  const x = opts.x ?? (orient === 'vertical' ? ARENA.x + 170 + engine.rng() * (ARENA.w - 340) : ARENA.x + 16);
  const y = opts.y ?? (orient === 'horizontal' ? ARENA.y + 135 + engine.rng() * (ARENA.h - 270) : ARENA.y + 16);
  const len = opts.len ?? (orient === 'horizontal' ? ARENA.w - 32 : ARENA.h - 32);

  const lane = {
    id: `lane_${engine.frame}_${engine.moltenLanes.length}`,
    orient,
    x,
    y,
    w: orient === 'horizontal' ? len : width,
    h: orient === 'horizontal' ? width : len,
    telegraph: opts.telegraph ?? 42,
    maxTelegraph: opts.telegraph ?? 42,
    life: opts.life ?? 420,
    maxLife: opts.life ?? 420,
    quenchedZones: opts.quenchedZones ? [...opts.quenchedZones] : [],
    labelX: opts.labelX,
    flowPhase: engine.rng() * Math.PI * 2,
    grazeCd: 0,
  };
  engine.moltenLanes.push(lane);
  return lane;
}

export function quenchSlagNear(engine, cx, cy, radius) {
  let count = 0;
  for (const lane of engine.moltenLanes) {
    if (lane.telegraph > 0) continue;
    const clampedX = Math.max(lane.x, Math.min(cx, lane.x + lane.w));
    const clampedY = Math.max(lane.y, Math.min(cy, lane.y + lane.h));
    if (Math.hypot(cx - clampedX, cy - clampedY) <= radius) {
      lane.quenchedZones.push({ x: clampedX, y: clampedY, r: Math.max(58, radius * 0.48), life: 320 });
      count++;
      engine.spawnParticles(clampedX, clampedY, 10, '#72efe0', 140, 4);
    }
  }
  return count;
}

export function isPointInMoltenSlag(lane, px, py, pad = 0) {
  if (lane.telegraph > 0) return false;
  if (px < lane.x - pad || px > lane.x + lane.w + pad || py < lane.y - pad || py > lane.y + lane.h + pad) {
    return false;
  }
  for (const q of lane.quenchedZones) {
    if (Math.hypot(px - q.x, py - q.y) <= q.r) return false;
  }
  return true;
}

export function updateMoltenLanes(engine) {
  const p = engine.player;
  let insideAny = false;

  for (let i = engine.moltenLanes.length - 1; i >= 0; i--) {
    const lane = engine.moltenLanes[i];
    lane.flowPhase += 0.08;
    if (lane.grazeCd > 0) lane.grazeCd--;

    for (let j = lane.quenchedZones.length - 1; j >= 0; j--) {
      if (--lane.quenchedZones[j].life <= 0) lane.quenchedZones.splice(j, 1);
    }

    if (lane.telegraph > 0) {
      lane.telegraph--;
      continue;
    }

    if (--lane.life <= 0) {
      engine.moltenLanes.splice(i, 1);
      continue;
    }

    // Quicksilver Dash cools a safe basalt bridge across Molten Lanes!
    if (p.dashFrames > 0) {
      if (isPointInMoltenSlag(lane, p.x, p.y, 4)) {
        if (engine.mods?.dashCoolsSlag) {
          lane.quenchedZones.push({ x: p.x, y: p.y, r: 62, life: 280 });
          engine.spawnParticles(p.x, p.y, 8, '#64e8dc', 130, 3.5);
        }
        if (lane.grazeCd === 0) {
          lane.grazeCd = 24;
          triggerGraze(engine, p.x, p.y, 'MOLTEN SKIM');
        }
      }
      continue;
    }

    if (isPointInMoltenSlag(lane, p.x, p.y, -4)) {
      insideAny = true;
    } else if (lane.grazeCd === 0 && isPointInMoltenSlag(lane, p.x, p.y, 26)) {
      lane.grazeCd = 38;
      triggerGraze(engine, p.x, p.y, 'CRUCIBLE GRAZE');
    }
  }

  if (insideAny) {
    p.slagBurnTicks = (p.slagBurnTicks || 0) + 1;
    if (p.slagBurnTicks >= (engine.mods?.slagGraceFrames || 8)) {
      p.slagBurnTicks = 0;
      hurtPlayer(engine, 'MOLTEN CRUCIBLE LANE', 'Stepped into active molten iron — Blink-Dash [Shift] or Parry a Bell to quench!');
    }
  } else {
    p.slagBurnTicks = 0;
  }
}
