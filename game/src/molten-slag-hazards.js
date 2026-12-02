// Dynamic Molten Crucible Floor Lanes that physically reshape safe ground and quench into basalt bridges.
import { ARENA } from './constants.js';
import { triggerGraze } from './graze-overdrive-heat.js';
import { hurtPlayer } from './parry-bolts-and-deflection.js';

export function spawnMoltenLane(engine, opts = {}) {
  const orient = opts.orient || (engine.rng() < 0.55 ? 'horizontal' : 'vertical'), width = opts.width || 66;
  const x = opts.x ?? (orient === 'vertical' ? ARENA.x + 170 + engine.rng() * (ARENA.w - 340) : ARENA.x + 16);
  const y = opts.y ?? (orient === 'horizontal' ? ARENA.y + 135 + engine.rng() * (ARENA.h - 270) : ARENA.y + 16);
  const len = opts.len ?? (orient === 'horizontal' ? ARENA.w - 32 : ARENA.h - 32);
  const lane = { id: `lane_${engine.frame}_${engine.moltenLanes.length}`, orient, x, y, w: orient === 'horizontal' ? len : width, h: orient === 'horizontal' ? width : len, telegraph: opts.telegraph ?? 42, maxTelegraph: opts.telegraph ?? 42, life: opts.life ?? 420, maxLife: opts.life ?? 420, quenchedZones: opts.quenchedZones ? [...opts.quenchedZones] : [], labelX: opts.labelX, flowPhase: engine.rng() * Math.PI * 2, grazeCd: 0 };
  engine.moltenLanes.push(lane); return lane;
}

export function quenchSlagNear(engine, cx, cy, radius) {
  let count = 0;
  for (const l of engine.moltenLanes) {
    if (l.telegraph > 0) continue;
    const x = Math.max(l.x, Math.min(cx, l.x + l.w)), y = Math.max(l.y, Math.min(cy, l.y + l.h));
    if (Math.hypot(cx - x, cy - y) <= radius) { l.quenchedZones.push({ x, y, r: Math.max(58, radius * 0.48), life: 320 }); count++; engine.spawnParticles(x, y, 10, '#72efe0', 140, 4); }
  }
  return count;
}

export function isPointInMoltenSlag(l, px, py, pad = 0) {
  if (l.telegraph > 0 || px < l.x - pad || px > l.x + l.w + pad || py < l.y - pad || py > l.y + l.h + pad) return false;
  for (const q of l.quenchedZones) if (Math.hypot(px - q.x, py - q.y) <= q.r) return false;
  return true;
}

export function updateMoltenLanes(engine) {
  const p = engine.player; let inside = false;
  for (let i = engine.moltenLanes.length - 1; i >= 0; i--) {
    const l = engine.moltenLanes[i]; l.flowPhase += 0.08; if (l.grazeCd > 0) l.grazeCd--;
    for (let j = l.quenchedZones.length - 1; j >= 0; j--) if (--l.quenchedZones[j].life <= 0) l.quenchedZones.splice(j, 1);
    if (l.telegraph > 0) { l.telegraph--; continue; }
    if (--l.life <= 0) { engine.moltenLanes.splice(i, 1); continue; }
    if (p.dashFrames > 0) {
      if (isPointInMoltenSlag(l, p.x, p.y, 4)) {
        if (engine.mods?.dashCoolsSlag) { l.quenchedZones.push({ x: p.x, y: p.y, r: 62, life: 280 }); engine.spawnParticles(p.x, p.y, 8, '#64e8dc', 130, 3.5); }
        if (l.grazeCd === 0) { l.grazeCd = 24; triggerGraze(engine, p.x, p.y, 'MOLTEN SKIM'); }
      }
      continue;
    }
    if (isPointInMoltenSlag(l, p.x, p.y, -4)) inside = true;
    else if (l.grazeCd === 0 && isPointInMoltenSlag(l, p.x, p.y, 26)) { l.grazeCd = 38; triggerGraze(engine, p.x, p.y, 'CRUCIBLE GRAZE'); }
  }
  if (inside) {
    if (++p.slagBurnTicks >= (engine.mods?.slagGraceFrames || 8)) { p.slagBurnTicks = 0; hurtPlayer(engine, 'MOLTEN CRUCIBLE LANE', 'Blink-Dash [Shift] or Parry a Bell to quench!'); }
  } else p.slagBurnTicks = 0;
}
