// 8 distinct enemy silhouettes, wave spawning, telegraph countdowns, and attack behaviors.
import { ARENA, DT, WAVES } from './constants.js';
import { createBoss } from './boss-foundry-phases.js';
import { hurtPlayer } from './parry-bolts-and-deflection.js';

let nextId = 1;
export function resetEntityIds() { nextId = 1; }

const SPECS_RAW = [
  ['slag_beetle', 'Slag Beetle', '#d46a2c', '#ffd45e', 38, 17, 118, 280],
  ['cinder_mortar', 'Cinder Mortar', '#4d6480', '#ff5d2e', 58, 20, 54, 440],
  ['spindle_turret', 'Spindle Turret', '#e2a336', '#42e0d2', 72, 22, 38, 540],
  ['quench_wisp', 'Quench Wisp', '#56c2ff', '#f6edd8', 30, 15, 132, 300],
  ['anvil_crusher', 'Anvil Crusher', '#435166', '#ffbe40', 118, 25, 64, 780, true],
  ['bellows_twin', 'Bellows Twin', '#d63e45', '#ffd254', 66, 19, 70, 600],
  ['crucible_pot', 'Crucible Urn', '#eb6f2c', '#fff1b5', 54, 20, 80, 480],
  ['furnace_hound', 'Furnace Hound', '#7d4a6e', '#ffb238', 62, 18, 105, 560],
];
export const ENEMY_SPECS = Object.fromEntries(SPECS_RAW.map(([id, name, color, accent, hp, radius, speed, score, armored]) => [id, { id, name, color, accent, hp, radius, speed, score, armored: !!armored }]));

export function createEnemy(type, x, y, hpScale = 1, extra = {}) {
  const sp = ENEMY_SPECS[type] || ENEMY_SPECS.slag_beetle, hp = Math.round(sp.hp * hpScale);
  return { id: `e${nextId++}`, type: sp.id, name: extra.name || sp.name, color: sp.color, accent: sp.accent, x, y, vx: 0, vy: 0, radius: extra.radius || sp.radius, hp, maxHp: hp, speed: extra.speed || sp.speed, score: extra.score || sp.score, armored: sp.armored, armorCracked: false, angle: 0, fireCd: 45 + Math.floor(Math.random() * 55), telegraph: 0, telegraphMax: 32, telegraphAngle: 0, flash: 0, spin: 0, ...extra };
}

export function spawnWaveEntities(e, wNum) {
  const def = WAVES[Math.min(WAVES.length - 1, Math.max(0, wNum - 1))], sc = 1 + (wNum - 1) * 0.1;
  e.waveTitle = def.title; let total = 0;
  for (const g of def.spawns) {
    for (let i = 0; i < g.count; i++) {
      const a = (i / Math.max(1, g.count)) * Math.PI * 2 + e.rng() * 0.7;
      e.enemies.push(createEnemy(g.type, Math.max(ARENA.x + 80, Math.min(ARENA.right - 80, ARENA.cx + Math.cos(a) * ARENA.w * 0.38)), Math.max(ARENA.y + 80, Math.min(ARENA.bottom - 80, ARENA.cy + Math.sin(a) * ARENA.h * 0.35)), sc, { fireCd: 40 + Math.floor(e.rng() * 60) }));
      total++;
    }
  }
  if (def.boss) { e.boss = createBoss(def.boss, sc); total += 3; }
  e.waveTotalFoes = Math.max(1, total);
}

export function fireEnemyBullet(e, x, y, ang, spd, o = {}) {
  e.bullets.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, r: o.r || (o.parryable ? 10 : 7), fromEnemy: true, parryable: !!o.parryable, color: o.color || (o.parryable ? '#ffd86b' : '#ff4d4d'), source: o.source || 'MOLTEN ORB', life: o.life || 240, grazed: false });
}

export function updateEnemies(engine) {
  const p = engine.player, rate = engine.wager?.fireRateMult || 1;
  for (const e of engine.enemies) {
    if (e.flash > 0) e.flash--;
    e.spin += 0.04;
    const dx = p.x - e.x, dy = p.y - e.y, d = Math.max(1, Math.hypot(dx, dy)); e.angle = Math.atan2(dy, dx);
    if (e.telegraph > 0) { if (--e.telegraph === 0) fireAttack(engine, e); continue; }
    const des = e.type === 'cinder_mortar' || e.type === 'spindle_turret' ? 280 : e.type === 'slag_beetle' ? 140 : 190;
    const dir = d > des ? 1 : d < des - 60 ? -0.55 : 0, str = e.type === 'quench_wisp' || e.type === 'furnace_hound' ? 0.65 : 0.28;
    e.x = Math.max(ARENA.x + e.radius + 14, Math.min(ARENA.right - e.radius - 14, e.x + ((dx / d) * dir - (dy / d) * str) * e.speed * DT));
    e.y = Math.max(ARENA.y + e.radius + 14, Math.min(ARENA.bottom - e.radius - 14, e.y + ((dy / d) * dir + (dx / d) * str) * e.speed * DT));
    if (d < e.radius + 12) hurtPlayer(engine, e.name.toUpperCase(), 'Keep spacing with Blink-Dash [Shift / RMB]!');
    if (--e.fireCd <= 0) { e.telegraph = e.type === 'furnace_hound' ? 30 : 24; e.telegraphMax = e.telegraph; e.telegraphAngle = e.angle; e.fireCd = Math.round((e.type === 'spindle_turret' ? 105 : 88) / rate); }
  }
}

function fireAttack(engine, e) {
  const a = e.telegraphAngle;
  if (e.type === 'spindle_turret') for (let k = 0; k < 6; k++) fireEnemyBullet(engine, e.x, e.y, e.spin + (k * Math.PI) / 3, 210, { parryable: k % 3 === 0, source: 'SPINDLE SPOKE' });
  else if (e.type === 'cinder_mortar') { engine.hazards.push({ kind: 'mortar', x: engine.player.x, y: engine.player.y, r: 58, timer: 56, maxTimer: 56 }); fireEnemyBullet(engine, e.x, e.y, a, 240, { parryable: true, r: 10, source: 'MORTAR SHELL' }); }
  else if (e.type === 'furnace_hound') { e.x = Math.max(ARENA.x + 30, Math.min(ARENA.right - 30, e.x + Math.cos(a) * 140)); e.y = Math.max(ARENA.y + 30, Math.min(ARENA.bottom - 30, e.y + Math.sin(a) * 140)); fireEnemyBullet(engine, e.x, e.y, a, 285, { parryable: true, source: 'HOUND FANG' }); }
  else if (e.type === 'bellows_twin') engine.beams.push({ x1: e.x, y1: e.y, x2: e.x + Math.cos(a) * 420, y2: e.y + Math.sin(a) * 420, telegraph: 28, life: 44, width: 14, source: 'BELLOWS BEAM', grazeCd: 0 });
  else { fireEnemyBullet(engine, e.x, e.y, a, 245, { parryable: true, source: `${e.name.toUpperCase()} ORB` }); if (e.type === 'anvil_crusher') for (const off of [-0.24, 0.24]) fireEnemyBullet(engine, e.x, e.y, a + off, 215, { parryable: false, source: 'ANVIL SHRAPNEL' }); }
}
