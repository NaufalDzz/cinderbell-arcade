// Diegetic telegraph builder: ground-projected danger lanes, golden parry crescent rings, mortar target runes.

export function buildTelegraphs(engine) {
  const telegraphs = [];
  const p = engine.player;

  // 1. Parryable Bronze Orbs approaching player show crisp golden double-crescent strike rings.
  for (const b of engine.bullets) {
    if (!b.fromEnemy || !b.parryable) continue;
    const d = Math.hypot(b.x - p.x, b.y - p.y);
    if (d < 220) {
      const inWindow = d < 130;
      telegraphs.push({ kind: 'parry_ring', x: b.x, y: b.y, r: b.r + (inWindow ? 18 : 11), inWindow });
    }
  }

  // 2. Enemy floor-projected lunge & aim chevron lanes.
  for (const e of engine.enemies) {
    if (e.telegraph > 0 && e.telegraphAngle !== undefined) {
      const len = e.type === 'furnace_hound' ? 235 : 185;
      telegraphs.push({
        kind: 'aim_laser',
        x1: e.x, y1: e.y,
        x2: e.x + Math.cos(e.telegraphAngle) * len,
        y2: e.y + Math.sin(e.telegraphAngle) * len,
        urgency: Math.min(1, 1 - e.telegraph / Math.max(1, e.telegraphMax || 36)),
        isBoss: false,
      });
    }
  }

  // 3. Boss ground-projected Clapper Lance danger lanes (projected directly on the kiln floor!).
  if (engine.boss && engine.boss.hp > 0 && engine.boss.aimLines) {
    for (const ln of engine.boss.aimLines) {
      telegraphs.push({
        kind: 'aim_laser',
        x1: ln.x1, y1: ln.y1, x2: ln.x2, y2: ln.y2,
        urgency: ln.urgency ?? 0.9,
        isBoss: true,
      });
    }
  }

  // 4. Mortar landing target runes.
  for (const h of engine.hazards) {
    if (h.kind === 'mortar') {
      telegraphs.push({
        kind: 'mortar_reticle',
        x: h.x, y: h.y, r: h.r,
        progress: 1 - h.timer / Math.max(1, h.maxTimer),
      });
    }
  }

  return telegraphs;
}
