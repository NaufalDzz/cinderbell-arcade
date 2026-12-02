// 8 distinct enemy silhouettes, wave spawning, telegraph countdowns, and attack behaviors.

import { ARENA, DT, WAVES } from './constants.js';
import { createBoss } from './boss-foundry-phases.js';
import { hurtPlayer } from './parry-bolts-and-deflection.js';

let nextId = 1;
export function resetEntityIds() { nextId = 1; }

export const ENEMY_SPECS = {
  slag_beetle: { id: 'slag_beetle', name: 'Slag Beetle', color: '#d46a2c', accent: '#ffd45e', hp: 38, radius: 17, speed: 118, score: 280 },
  cinder_mortar: { id: 'cinder_mortar', name: 'Cinder Mortar', color: '#4d6480', accent: '#ff5d2e', hp: 58, radius: 20, speed: 54, score: 440 },
  spindle_turret: { id: 'spindle_turret', name: 'Spindle Turret', color: '#e2a336', accent: '#42e0d2', hp: 72, radius: 22, speed: 38, score: 540 },
  quench_wisp: { id: 'quench_wisp', name: 'Quench Wisp', color: '#56c2ff', accent: '#f6edd8', hp: 30, radius: 15, speed: 132, score: 300 },
  anvil_crusher: { id: 'anvil_crusher', name: 'Anvil Crusher', color: '#435166', accent: '#ffbe40', hp: 118, radius: 25, speed: 64, score: 780, armored: true },
  bellows_twin: { id: 'bellows_twin', name: 'Bellows Twin', color: '#d63e45', accent: '#ffd254', hp: 66, radius: 19, speed: 70, score: 600 },
  crucible_pot: { id: 'crucible_pot', name: 'Crucible Urn', color: '#eb6f2c', accent: '#fff1b5', hp: 54, radius: 20, speed: 80, score: 480 },
  furnace_hound: { id: 'furnace_hound', name: 'Furnace Hound', color: '#7d4a6e', accent: '#ffb238', hp: 62, radius: 18, speed: 105, score: 560 },
};

export function createEnemy(type, x, y, hpScale = 1, extra = {}) {
  const sp = ENEMY_SPECS[type] || ENEMY_SPECS.slag_beetle;
  return {
    id: `e${nextId++}`,
    type: sp.id,
    name: extra.name || sp.name,
    color: sp.color,
    accent: sp.accent,
    x, y,
    vx: 0, vy: 0,
    radius: extra.radius || sp.radius,
    hp: Math.round(sp.hp * hpScale),
    maxHp: Math.round(sp.hp * hpScale),
    speed: extra.speed || sp.speed,
    score: extra.score || sp.score,
    armored: !!sp.armored,
    armorCracked: false,
    angle: 0,
    fireCd: 45 + Math.floor(Math.random() * 55),
    telegraph: 0,
    telegraphMax: 32,
    telegraphAngle: 0,
    telegraphLabel: '',
    flash: 0,
    spin: 0,
    ...extra,
  };
}

export function spawnWaveEntities(engine, waveNum) {
  const def = WAVES[Math.min(WAVES.length - 1, Math.max(0, waveNum - 1))];
  engine.waveTitle = def.title;
  const hpScale = 1 + (waveNum - 1) * 0.1;
  const pad = 80;
  let total = 0;

  for (const g of def.spawns) {
    for (let i = 0; i < g.count; i++) {
      const ang = (i / Math.max(1, g.count)) * Math.PI * 2 + engine.rng() * 0.7;
      const rx = ARENA.cx + Math.cos(ang) * (ARENA.w * 0.38);
      const ry = ARENA.cy + Math.sin(ang) * (ARENA.h * 0.35);
      const x = Math.max(ARENA.x + pad, Math.min(ARENA.right - pad, rx));
      const y = Math.max(ARENA.y + pad, Math.min(ARENA.bottom - pad, ry));
      engine.enemies.push(createEnemy(g.type, x, y, hpScale, { fireCd: 40 + Math.floor(engine.rng() * 60) }));
      total++;
    }
  }
  if (def.boss) {
    engine.boss = createBoss(def.boss, hpScale);
    total += 3;
  }
  engine.waveTotalFoes = Math.max(1, total);
}

export function fireEnemyBullet(engine, x, y, ang, spd, opts = {}) {
  engine.bullets.push({
    x, y,
    vx: Math.cos(ang) * spd,
    vy: Math.sin(ang) * spd,
    r: opts.r || (opts.parryable ? 10 : 7),
    fromEnemy: true,
    parryable: !!opts.parryable,
    color: opts.color || (opts.parryable ? '#ffd86b' : '#ff4d4d'),
    source: opts.source || 'MOLTEN ORB',
    life: opts.life || 240,
    grazed: false,
  });
}

export function updateEnemies(engine) {
  const p = engine.player;
  const rate = engine.wager?.fireRateMult || 1.0;

  for (const e of engine.enemies) {
    if (e.flash > 0) e.flash--;
    e.spin += 0.04;
    const dx = p.x - e.x, dy = p.y - e.y;
    const dist = Math.max(1, Math.hypot(dx, dy));
    e.angle = Math.atan2(dy, dx);

    // Telegraph countdown before firing.
    if (e.telegraph > 0) {
      e.telegraph--;
      if (e.telegraph === 0) executeTelegraphedAttack(engine, e);
      continue;
    }

    const desiredDist = e.type === 'cinder_mortar' || e.type === 'spindle_turret' ? 280 : e.type === 'slag_beetle' ? 140 : 190;
    const dir = dist > desiredDist ? 1 : dist < desiredDist - 60 ? -0.55 : 0;
    const strafe = (e.type === 'quench_wisp' || e.type === 'furnace_hound') ? 0.65 : 0.28;
    e.x += ((dx / dist) * dir - (dy / dist) * strafe) * e.speed * DT;
    e.y += ((dy / dist) * dir + (dx / dist) * strafe) * e.speed * DT;
    e.x = Math.max(ARENA.x + e.radius + 14, Math.min(ARENA.right - e.radius - 14, e.x));
    e.y = Math.max(ARENA.y + e.radius + 14, Math.min(ARENA.bottom - e.radius - 14, e.y));

    if (dist < e.radius + 12) {
      hurtPlayer(engine, e.name.toUpperCase(), 'Keep spacing with Blink-Dash [Shift / RMB]!');
    }

    if (--e.fireCd <= 0) {
      e.telegraph = e.type === 'furnace_hound' ? 30 : 24;
      e.telegraphMax = e.telegraph;
      e.telegraphAngle = e.angle;
      e.telegraphLabel = e.type === 'furnace_hound' ? 'LUNGE' : e.type === 'anvil_crusher' ? 'PARRY ORB' : '';
      e.fireCd = Math.round((e.type === 'spindle_turret' ? 105 : 88) / rate);
    }
  }
}

function executeTelegraphedAttack(engine, e) {
  const a = e.telegraphAngle;
  if (e.type === 'spindle_turret') {
    for (let k = 0; k < 6; k++) {
      fireEnemyBullet(engine, e.x, e.y, e.spin + (k * Math.PI) / 3, 210, { parryable: k % 3 === 0, source: 'SPINDLE SPOKE' });
    }
  } else if (e.type === 'cinder_mortar') {
    engine.hazards.push({ kind: 'mortar', x: engine.player.x, y: engine.player.y, r: 58, timer: 56, maxTimer: 56 });
    fireEnemyBullet(engine, e.x, e.y, a, 240, { parryable: true, r: 10, source: 'MORTAR SHELL' });
  } else if (e.type === 'furnace_hound') {
    e.x = Math.max(ARENA.x + 30, Math.min(ARENA.right - 30, e.x + Math.cos(a) * 140));
    e.y = Math.max(ARENA.y + 30, Math.min(ARENA.bottom - 30, e.y + Math.sin(a) * 140));
    fireEnemyBullet(engine, e.x, e.y, a, 285, { parryable: true, source: 'HOUND FANG' });
  } else if (e.type === 'bellows_twin') {
    engine.beams.push({ x1: e.x, y1: e.y, x2: e.x + Math.cos(a) * 420, y2: e.y + Math.sin(a) * 420, telegraph: 28, life: 44, width: 14, source: 'BELLOWS BEAM', grazeCd: 0 });
  } else {
    fireEnemyBullet(engine, e.x, e.y, a, 245, { parryable: true, source: `${e.name.toUpperCase()} ORB` });
    if (e.type === 'anvil_crusher') {
      fireEnemyBullet(engine, e.x, e.y, a - 0.24, 215, { parryable: false, source: 'ANVIL SHRAPNEL' });
      fireEnemyBullet(engine, e.x, e.y, a + 0.24, 215, { parryable: false, source: 'ANVIL SHRAPNEL' });
    }
  }
}
