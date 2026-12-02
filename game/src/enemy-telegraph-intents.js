// Explicit readable diegetic enemy telegraphs: aim lasers, [PARRY!] strike rings, mortar reticles, boss intents.

export function buildTelegraphs(engine) {
  const telegraphs = [];
  const p = engine.player;

  // 1. Parryable Bronze Orbs approaching player show crisp pulsing [PARRY!] strike-window ring.
  for (const b of engine.bullets) {
    if (!b.fromEnemy || !b.parryable) continue;
    const d = Math.hypot(b.x - p.x, b.y - p.y);
    if (d < 210) {
      const inWindow = d < 120;
      telegraphs.push({
        kind: 'parry_ring',
        x: b.x,
        y: b.y,
        r: b.r + (inWindow ? 18 : 11),
        inWindow,
        label: inWindow ? 'PARRY!' : '',
      });
    }
  }

  // 2. Enemy attack telegraphs (crimson converging aim-lasers, lunge vectors, armor shields).
  for (const e of engine.enemies) {
    if (e.telegraph > 0 && e.telegraphAngle !== undefined) {
      const len = e.type === 'furnace_hound' ? 230 : 190;
      telegraphs.push({
        kind: 'aim_laser',
        x1: e.x,
        y1: e.y,
        x2: e.x + Math.cos(e.telegraphAngle) * len,
        y2: e.y + Math.sin(e.telegraphAngle) * len,
        urgency: Math.min(1, 1 - e.telegraph / Math.max(1, e.telegraphMax || 36)),
        label: e.telegraphLabel || '',
      });
    }
  }

  // 3. Boss intent telegraph (aim beams, pour zones, and overhead countdown banner).
  if (engine.boss && engine.boss.hp > 0) {
    const b = engine.boss;
    if (b.intentTimer > 0 && b.intentLabel) {
      telegraphs.push({
        kind: 'boss_intent',
        x: b.intentX ?? b.x,
        y: b.intentY ?? Math.max(170, b.y - b.radius - 64),
        label: b.intentLabel,
        seconds: (b.intentTimer / 60).toFixed(1),
        parryable: !!b.intentParryable,
      });
    }
    if (b.aimLines) {
      for (const ln of b.aimLines) {
        telegraphs.push({
          kind: 'aim_laser',
          x1: ln.x1,
          y1: ln.y1,
          x2: ln.x2,
          y2: ln.y2,
          urgency: ln.urgency ?? 0.85,
          label: ln.label || '',
        });
      }
    }
  }

  // 4. Mortar landing reticles.
  for (const h of engine.hazards) {
    if (h.kind === 'mortar') {
      telegraphs.push({
        kind: 'mortar_reticle',
        x: h.x,
        y: h.y,
        r: h.r,
        progress: 1 - h.timer / Math.max(1, h.maxTimer),
      });
    }
  }

  return telegraphs;
}
