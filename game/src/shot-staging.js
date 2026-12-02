// 4-shot real-engine staging: Cover (W6 Boss), Escalation (W9 Eclipse Toll), Wager Altar, Debrief (942k).
import { ARENA } from './constants.js';
import { computeRelicMods } from './relic-synergy-forge.js';
import { createEnemy, fireEnemyBullet } from './enemy-archetypes.js';
import { createBoss } from './boss-foundry-phases.js';
import { spawnMoltenLane } from './molten-slag-hazards.js';
import { spawnIngot } from './graze-overdrive-heat.js';
import { generateWagerChoices } from './foundry-wager-dilemmas.js';

export function stageShot(e, kind, seed = 1) {
  e.resetRun(seed, 'playing'); e.eclipseMode = false;
  e.enemies = []; e.bullets = []; e.beams = []; e.moltenLanes = [];
  e.harmonicArcs = []; e.rings = []; e.ingots = []; e.hazards = [];
  ({ cover: stageCover, escalation: stageEscalation, wager: stageWager, debrief: stageDebrief, gameover: stageDebrief })[kind]?.(e);
}

function setup(e, w, title, score, rels, heat, ch, lives = 3) {
  e.wave = w; e.waveTitle = title; e.score = score; e.heldRelics = [...rels];
  e.wager = { id: 'stoke', name: 'OVERCLOCK', mult: 2.5, multLabel: '×2.5 SCORE', fireRateMult: 1.2, waveRadiusMult: 1.25, grazeHeatMult: 1.4 };
  e.mods = computeRelicMods(e.heldRelics, e.wager);
  Object.assign(e.player, { lives, heat, peakHeat: heat, wavePeakHeat: heat, chain: ch, bellMeter: 100, dashPips: e.mods.maxDashPips, amberWardReady: e.mods.amberWard, parries: 42, parryAttempts: 46, grazes: 96 });
  e.frame = 420;
}

function shards(e, cx, cy, n, r0, r1, cols) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + e.rng() * 0.35, d = r0 + e.rng() * (r1 - r0);
    e.particles.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, vx: 0, vy: 0, color: cols[i % cols.length], size: 4.5 + e.rng() * 4.5, life: 24, maxLife: 30, shard: i % 2 === 0, rot: a + e.rng() });
  }
}

function addArc(e, x1, y1, x2, y2, life, seed, width = 6) { e.harmonicArcs.push({ x1, y1, x2, y2, life, maxLife: 28, seed, width }); }
function addRing(e, x, y, r, maxR, color, life, toll = false) { e.rings.push({ x, y, r, maxR, color, life, maxLife: 24, harmonic: true, toll }); }

function stageCover(e) {
  setup(e, 6, 'Clapper Sanctum', 684920, ['split_chime', 'harmonic_bridge', 'echo_parry', 'quicksilver_dash', 'amber_ward'], 8.4, 32, 3);
  const p = e.player, [b0, b1, b2] = e.bells;
  Object.assign(p, { x: 422, y: 486, aimAngle: -0.34, strikeActive: 11, strikeAngle: -0.34, scarf: Array.from({ length: 10 }, (_, i) => ({ x: 422 - i * 11, y: 486 + i * 4 + Math.sin(i * 0.8) * 5 })) });
  e.afterimages.push({ x: 350, y: 508, angle: -0.34, life: 8, maxLife: 12 }, { x: 386, y: 497, angle: -0.34, life: 11, maxLife: 12 });

  const b = createBoss('clapper_colossus', 1.5);
  Object.assign(b, { x: 796, y: 360, hp: Math.round(b.maxHp * 0.52), phase: 2, crackedFrames: 100, aimLines: [{ x1: 782, y1: 424, x2: 526, y2: 446, urgency: 0.95, isBoss: true }] });
  e.boss = b;
  e.beams.push({ x1: 782, y1: 424, x2: 528, y2: 446, telegraph: 0, active: true, life: 32, width: 18, source: 'CLAPPER LANCE' });
  spawnMoltenLane(e, { orient: 'horizontal', x: ARENA.x + 34, y: 580, len: ARENA.w - 68, width: 58, telegraph: 0, life: 360, quenchedZones: [{ x: b2.x, y: 608, r: 98, life: 300 }] });

  b0.glow = 1; b0.swing = -0.26; b1.glow = 0.96; b1.swing = 0.24; b2.glow = 1; b2.swing = -0.22;
  addArc(e, 530, 446, b0.x, b0.y, 24, 11); addArc(e, b0.x, b0.y, b1.x, b1.y, 26, 37); addArc(e, b1.x, b1.y, b2.x, b2.y, 24, 73, 5.5); addArc(e, b2.x, b2.y, b0.x, b0.y, 20, 91, 4.5);
  addRing(e, b0.x, b0.y, 148, 225, '#ffd86b', 16); addRing(e, b1.x, b1.y, 106, 225, '#ffd86b', 18); addRing(e, 532, 446, 78, 150, '#fff0a6', 14);

  for (const off of [-0.18, 0, 0.18]) { const d = off ? 185 : 270, a = -0.28 + off; e.bullets.push({ x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, vx: Math.cos(a) * 760, vy: Math.sin(a) * 760, r: 12, fromEnemy: false, parried: true, pierce: 3, life: 100 }); }
  fireEnemyBullet(e, 336, 444, 0.3, 220, { parryable: true, r: 13, source: 'CLAPPER ORB' });
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, r = 148 + (i % 3) * 46; fireEnemyBullet(e, b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, a, 195, { parryable: i % 5 === 0, r: i % 5 === 0 ? 11 : 7 }); }
  shards(e, b0.x, b0.y, 28, 35, 148, ['#ffe87c', '#fff7d2', '#ff8e3c', '#5cf2e6']); shards(e, 534, 444, 24, 24, 98, ['#ffe87c', '#fff', '#ff6434', '#42e0d2']);

  for (const [t, x, y, sc, ex] of [['spindle_turret', 168, 368, 1.3], ['anvil_crusher', 1094, 462, 1.4], ['furnace_hound', 706, 520, 1.3, { telegraph: 18, telegraphMax: 30, telegraphAngle: 3.05 }], ['cinder_mortar', 176, 512, 1.3]]) e.enemies.push(createEnemy(t, x, y, sc, ex));
  e.starbursts.push({ x: 536, y: 444, r: 58, color: '#ffe680', life: 13, maxLife: 16, rot: 0.3 }, { x: b.x - 42, y: b.y + 44, r: 62, color: '#ffd254', life: 12, maxLife: 16, rot: 0.9 });
  e.grazeArcs.push({ x1: p.x, y1: p.y, x2: 354, y2: 454, life: 11, maxLife: 13 });
  spawnIngot(e, 554, 502, 650); spawnIngot(e, 608, 474, 650);
  e.spawnPopup(434, 316, 'PERFECT PARRY +24,800', '#ffd86b', 1.25, '×8.4 HEAT · 3-BELL TRIANGLE');
  e.spawnPopup(b.x + 18, b.y + 132, '-210 CORE CRACKED!', '#ffe88a', 1.15, 'SHATTER ×42 SPARKS');
}

function stageEscalation(e) {
  setup(e, 9, 'Eclipse Overdrive', 814650, ['split_chime', 'harmonic_bridge', 'echo_parry', 'quicksilver_dash', 'molten_wake', 'brass_focus'], 8.9, 58, 2);
  e.eclipseMode = true;
  const p = e.player, px = ARENA.cx - 86, py = ARENA.cy + 34;
  Object.assign(p, { x: px, y: py, aimAngle: -0.28, strikeActive: 10, strikeAngle: -0.28, bellMeter: 62, tollingActive: true, scarf: Array.from({ length: 10 }, (_, i) => ({ x: px - i * 12, y: py + i * 3.2 })) });
  e.afterimages.push({ x: px - 74, y: py + 20, angle: -0.28, life: 9, maxLife: 12 }, { x: px - 38, y: py + 10, angle: -0.28, life: 11, maxLife: 12 });

  const b = createBoss('crucible_seraph', 1.8);
  Object.assign(b, { x: 882, y: 368, hp: Math.round(b.maxHp * 0.36), phase: 3, crackedFrames: 110 }); e.boss = b;

  addRing(e, px, py, 330, 420, '#ffe57a', 22, true); addRing(e, px, py, 215, 340, '#5ef7ea', 18, true);
  for (const bl of e.bells) { bl.glow = 1; bl.swing = bl.idx % 2 ? 0.32 : -0.32; addRing(e, bl.x, bl.y, bl.idx === 1 ? 94 : 122, 210, '#ffd86b', 16); addArc(e, px + 28, py - 12, bl.x, bl.y, 24, 41 + bl.idx * 37, 6.5); }
  e.beams.push({ x1: b.x - 16, y1: b.y + 16, x2: 196, y2: 616, telegraph: 0, active: true, life: 30, width: 20, source: 'SERAPH LANCE' });

  for (const [t, x, y, ex] of [['anvil_crusher', 214, 344, { armorCracked: true }], ['spindle_turret', 1094, 520], ['bellows_twin', 280, 588], ['furnace_hound', 862, 548, { telegraph: 14, telegraphMax: 30, telegraphAngle: 3.1 }], ['cinder_mortar', 1108, 286], ['quench_wisp', 426, 212]]) e.enemies.push(createEnemy(t, x, y, 1.5, ex));
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * Math.PI * 2, r = 315 + (i % 3) * 28, bx = px + Math.cos(a) * r, by = py + Math.sin(a) * r;
    if (bx > ARENA.x + 42 && bx < ARENA.right - 42 && by > ARENA.y + 42 && by < ARENA.bottom - 42) fireEnemyBullet(e, bx, by, a, 210, { parryable: i % 5 === 0, r: i % 5 === 0 ? 11 : 7 });
  }
  shards(e, px, py, 58, 290, 368, ['#fff6be', '#ffd86b', '#ff6428', '#56f5e8']);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + 0.35; e.starbursts.push({ x: px + Math.cos(a) * 328, y: py + Math.sin(a) * 328, r: 34, color: k % 2 ? '#ff5244' : '#ffe57a', life: 13, maxLife: 18, rot: a }); }
  e.starbursts.push({ x: b.x - 36, y: b.y + 22, r: 68, color: '#ff6e34', life: 14, maxLife: 18, rot: 1.1 });
  e.spawnPopup(px + 8, py - 186, 'GREAT BELL TOLL! +84,200', '#fff4b8', 1.42, 'ECLIPSE OVERDRIVE · SHATTER ×64');
}

function stageWager(e) {
  setup(e, 6, 'Clapper Sanctum', 684920, ['split_chime', 'harmonic_bridge', 'quicksilver_dash'], 7.4, 32, 2);
  spawnMoltenLane(e, { orient: 'horizontal', x: ARENA.x + 34, y: 420, len: ARENA.w - 68, width: 66, telegraph: 0, life: 360 });
  e.wagerSummary = { clearedWave: 6, waveScoreGain: 148400, clearBonus: 36200, flawless: true, parries: 36, peakHeat: 8.4 };
  e.wagerChoices = generateWagerChoices(e); e.state = 'wager';
}

function stageDebrief(e) {
  setup(e, 9, 'Eclipse Overdrive', 942680, ['split_chime', 'harmonic_bridge', 'echo_parry', 'quicksilver_dash', 'molten_wake', 'brass_focus'], 8.9, 58, 0);
  e.eclipseMode = true; Object.assign(e.player, { x: 548, y: 446, aimAngle: -0.35 });
  e.waveHistory = [[1, 54200, 2.8], [2, 138400, 4.1], [3, 256800, 5.5], [4, 374200, 6.4], [5, 504900, 7.4], [6, 684920, 8.4], [7, 748200, 8.1], [8, 826400, 8.6], [9, 942680, 8.9]].map(([wave, score, peakHeat]) => ({ wave, score, peakHeat }));
  const b = createBoss('crucible_seraph', 1.8); Object.assign(b, { x: 774, y: 386, hp: 180, phase: 3, crackedFrames: 60 }); e.boss = b;
  e.beams.push({ x1: 758, y1: 402, x2: 416, y2: 510, telegraph: 0, active: true, life: 28, width: 18, source: 'SERAPH LANCE' });
  e.starbursts.push({ x: 548, y: 446, r: 64, color: '#ff444f', life: 12, maxLife: 16, rot: 0.4 });
  e.causeOfDeath = { source: 'SERAPH LANCE', timing: 'MISSED PARRY BY 28ms', detail: 'Blink-Dash [Shift / RMB] crosses active beams cleanly or strike inside the golden crescent ring!', x: 548, y: 446, wave: 9 };
  if (e.renderer) { e.renderer.render(e); e.renderer.captureKillCam(e, e.causeOfDeath); }
  e.newHighScore = true; e.insertScore('NFD'); e.state = 'gameover';
}
