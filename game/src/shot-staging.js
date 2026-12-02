// Deterministic real-engine staging for all 4 contact-sheet shots (cover, escalation, wager, debrief).

import { ARENA } from './constants.js';
import { computeRelicMods } from './relic-synergy-forge.js';
import { createEnemy, fireEnemyBullet } from './enemy-archetypes.js';
import { createBoss } from './boss-foundry-phases.js';
import { spawnMoltenLane } from './molten-slag-hazards.js';
import { spawnIngot } from './graze-overdrive-heat.js';
import { generateWagerChoices } from './foundry-wager-dilemmas.js';

export function stageShot(engine, kind, seed = 1) {
  engine.resetRun(seed, 'playing');
  engine.enemies = []; engine.bullets = []; engine.beams = []; engine.moltenLanes = [];
  engine.harmonicArcs = []; engine.rings = []; engine.ingots = []; engine.hazards = [];
  if (kind === 'cover') stageCover(engine);
  else if (kind === 'escalation') stageEscalation(engine);
  else if (kind === 'wager') stageWager(engine);
  else if (kind === 'debrief' || kind === 'gameover') stageDebrief(engine);
}

function setupRun(engine, wave, score, relics, heat, chain) {
  engine.wave = wave; engine.waveTitle = wave === 6 ? 'Clapper Sanctum' : 'High Crucible'; engine.score = score;
  engine.heldRelics = [...relics];
  engine.wager = { id: 'stoke', name: 'STOKE OVERDRIVE', mult: 2.5, multLabel: '×2.5 SCORE', fireRateMult: 1.2, waveRadiusMult: 1.25, grazeHeatMult: 1.4 };
  engine.mods = computeRelicMods(engine.heldRelics, engine.wager);
  Object.assign(engine.player, { heat, peakHeat: heat, wavePeakHeat: heat, chain, bellMeter: 100, dashPips: engine.mods.maxDashPips, amberWardReady: engine.mods.amberWard, parries: 34, parryAttempts: 38, grazes: 72 });
  engine.frame = 420;
}

function stageCover(engine) {
  setupRun(engine, 6, 684920, ['split_chime', 'harmonic_bridge', 'echo_parry', 'quicksilver_dash', 'amber_ward'], 7.6, 24);
  const p = engine.player;
  p.x = 468; p.y = 482; p.aimAngle = -0.34; p.strikeActive = 10; p.strikeAngle = -0.34;
  p.scarf = Array.from({ length: 9 }, (_, i) => ({ x: p.x - i * 11, y: p.y + i * 4.5 + Math.sin(i * 0.8) * 5 }));

  const b = createBoss('clapper_colossus', 1.5);
  Object.assign(b, { x: 815, y: 326, hp: Math.round(b.maxHp * 0.54), phase: 2, crackedFrames: 90, intentTimer: 24, intentLabel: 'CLAPPER LANCE · PARRYABLE', intentParryable: true, intentY: 176 });
  b.aimLines = [{ x1: b.x - 16, y1: b.y + 32, x2: p.x + 125, y2: p.y + 20, urgency: 0.9 }];
  engine.boss = b;

  spawnMoltenLane(engine, { orient: 'horizontal', x: ARENA.x + 16, y: 562, len: ARENA.w - 32, width: 64, telegraph: 0, life: 360, quenchedZones: [{ x: engine.bells[2].x, y: 594, r: 94, life: 300 }] });

  const [b0, b1, b2] = engine.bells;
  b0.glow = 1; b0.swing = -0.26; b1.glow = 0.95; b1.swing = 0.24; b2.glow = 1; b2.swing = -0.22;
  engine.harmonicArcs.push(
    { x1: p.x + 62, y1: p.y - 24, x2: b0.x, y2: b0.y, life: 24, maxLife: 28, seed: 11, width: 5.5 },
    { x1: b0.x, y1: b0.y, x2: b1.x, y2: b1.y, life: 26, maxLife: 28, seed: 37, width: 5.2 },
    { x1: b1.x, y1: b1.y, x2: b2.x, y2: b2.y, life: 22, maxLife: 28, seed: 73, width: 4.8 },
  );
  engine.rings.push(
    { x: b0.x, y: b0.y, r: 148, maxR: 220, color: '#ffd86b', life: 16, maxLife: 26, harmonic: true },
    { x: b1.x, y: b1.y, r: 122, maxR: 220, color: '#ffd86b', life: 18, maxLife: 26, harmonic: true },
    { x: p.x + 64, y: p.y - 24, r: 88, maxR: 165, color: '#ffe680', life: 14, maxLife: 22, harmonic: true },
  );

  for (const off of [-0.16, 0, 0.16]) {
    const d = off === 0 ? 225 : 145;
    engine.bullets.push({ x: p.x + Math.cos(-0.42 + off) * d, y: p.y + Math.sin(-0.42 + off) * d, vx: Math.cos(-0.42 + off) * 720, vy: Math.sin(-0.42 + off) * 720, r: 11, fromEnemy: false, parried: true, pierce: 3, life: 100 });
  }
  fireEnemyBullet(engine, 360, 444, 0.34, 220, { parryable: true, r: 13, source: 'CLAPPER ORB' });
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, rad = 128 + (i % 3) * 52;
    fireEnemyBullet(engine, b.x + Math.cos(a) * rad, b.y + Math.sin(a) * rad, a, 190, { parryable: i % 5 === 0, r: i % 5 === 0 ? 11 : 7 });
  }
  for (let i = 0; i < 32; i++) engine.spawnParticles(b0.x + (engine.rng() - 0.5) * 210, b0.y + (engine.rng() - 0.5) * 160, 2, i % 2 ? '#ffe27a' : '#fff9db', 160, 4);

  engine.enemies.push(createEnemy('spindle_turret', 188, 365, 1.3), createEnemy('anvil_crusher', 1070, 468, 1.4), createEnemy('furnace_hound', 720, 498, 1.3, { telegraph: 18, telegraphMax: 30, telegraphAngle: 3 }));
  engine.starbursts.push({ x: p.x + 76, y: p.y - 28, r: 62, color: '#ffe680', life: 13, maxLife: 16, rot: 0.3 }, { x: b.x - 58, y: b.y + 38, r: 64, color: '#ffd254', life: 12, maxLife: 16, rot: 0.9 });
  engine.grazeArcs.push({ x1: p.x, y1: p.y, x2: 376, y2: 452, life: 11, maxLife: 13 });
  spawnIngot(engine, 560, 495, 650); spawnIngot(engine, 608, 472, 650);
  engine.spawnPopup(495, 362, 'PERFECT PARRY +24,800', '#ffd86b', 1.18, '×7.6 HEAT · HARMONIC CHAIN ×3');
  engine.spawnPopup(b.x + 6, b.y + 104, '-185 CORE CRACKED!', '#ffe27a', 1.12, 'BELL SHATTER ×14');
}

function stageEscalation(engine) {
  setupRun(engine, 6, 512480, ['split_chime', 'harmonic_bridge', 'echo_parry', 'quicksilver_dash', 'molten_wake', 'brass_focus'], 6.8, 19);
  const p = engine.player;
  p.x = 532; p.y = 425; p.aimAngle = -0.25; p.dashFrames = 4;
  p.scarf = Array.from({ length: 9 }, (_, i) => ({ x: p.x - i * 12, y: p.y + i * 3 }));
  engine.afterimages.push({ x: 455, y: 445, angle: -0.25, life: 9, maxLife: 12 }, { x: 494, y: 435, angle: -0.25, life: 11, maxLife: 12 });

  const b = createBoss('clapper_colossus', 1.5);
  Object.assign(b, { x: 810, y: 308, hp: Math.round(b.maxHp * 0.44), phase: 2, intentTimer: 24, intentLabel: 'CRUCIBLE POUR · CROSS-BEAM', intentParryable: false, intentY: 172 });
  engine.boss = b;

  spawnMoltenLane(engine, { orient: 'horizontal', x: ARENA.x + 16, y: 392, len: ARENA.w - 32, width: 66, telegraph: 0, life: 360, quenchedZones: [{ x: 532, y: 425, r: 74, life: 260 }] });
  spawnMoltenLane(engine, { orient: 'vertical', x: 690, y: ARENA.y + 16, len: ARENA.h - 32, width: 62, telegraph: 0, life: 320, quenchedZones: [] });
  spawnMoltenLane(engine, { orient: 'horizontal', x: ARENA.x + 16, y: 594, len: ARENA.w - 32, width: 54, telegraph: 20, maxTelegraph: 42, life: 300, labelX: 955 });

  engine.beams.push({ x1: b.x - 58, y1: b.y + 42, x2: 245, y2: 540, telegraph: 0, active: true, life: 36, width: 16, source: 'CLAPPER LANCE', grazeCd: 0 });
  engine.bells[1].glow = 0.85; engine.bells[1].swing = 0.2;
  engine.harmonicArcs.push({ x1: engine.bells[0].x, y1: engine.bells[0].y, x2: engine.bells[1].x, y2: engine.bells[1].y, life: 20, maxLife: 28, seed: 23, width: 4.5 });
  engine.rings.push({ x: engine.bells[1].x, y: engine.bells[1].y, r: 122, maxR: 210, color: '#ffd86b', life: 15, maxLife: 24, harmonic: true });
  engine.enemies.push(createEnemy('anvil_crusher', 210, 310, 1.4), createEnemy('spindle_turret', 1075, 515, 1.4), createEnemy('bellows_twin', 330, 560, 1.3), createEnemy('furnace_hound', 865, 520, 1.3, { telegraph: 16, telegraphMax: 30, telegraphAngle: 3.1 }));
  fireEnemyBullet(engine, 598, 502, 2.9, 220, { parryable: true, r: 13 });
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; fireEnemyBullet(engine, b.x + Math.cos(a) * 145, b.y + Math.sin(a) * 145, a, 200, { parryable: i % 4 === 0 }); }
  engine.grazeArcs.push({ x1: p.x, y1: p.y, x2: 492, y2: 446, life: 11, maxLife: 13 });
  engine.spawnPopup(485, 336, 'QUICKSILVER BRIDGE · ×6.8 HEAT', '#64f0e4', 1.05, 'DASH COOLS SAFE BASALT PATH');
}

function stageWager(engine) {
  setupRun(engine, 6, 462800, ['split_chime', 'harmonic_bridge', 'quicksilver_dash'], 5.8, 16);
  spawnMoltenLane(engine, { orient: 'horizontal', x: ARENA.x + 16, y: 420, len: ARENA.w - 32, width: 64, telegraph: 0, life: 360 });
  engine.wagerSummary = { clearedWave: 6, waveScoreGain: 148400, clearBonus: 36200, flawless: true, parries: 29, peakHeat: 6.4 };
  engine.wagerChoices = generateWagerChoices(engine);
  engine.state = 'wager';
}

function stageDebrief(engine) {
  setupRun(engine, 7, 648920, ['split_chime', 'harmonic_bridge', 'echo_parry', 'quicksilver_dash', 'molten_wake'], 7.4, 21);
  Object.assign(engine.player, { x: 595, y: 445, lives: 0, aimAngle: -0.5 });
  engine.waveHistory = [
    { wave: 1, score: 44200, peakHeat: 2.6 }, { wave: 2, score: 112800, peakHeat: 3.9 }, { wave: 3, score: 218400, peakHeat: 5.2 },
    { wave: 4, score: 316900, peakHeat: 5.8 }, { wave: 5, score: 438500, peakHeat: 6.6 }, { wave: 6, score: 574200, peakHeat: 7.4 }, { wave: 7, score: 648920, peakHeat: 7.1 },
  ];
  const b = createBoss('clapper_colossus', 1.6);
  Object.assign(b, { x: 765, y: 330, hp: 240, phase: 3 }); engine.boss = b;
  spawnMoltenLane(engine, { orient: 'horizontal', x: ARENA.x + 16, y: 505, len: ARENA.w - 32, width: 58, telegraph: 0, life: 300 });
  engine.beams.push({ x1: b.x - 58, y1: b.y + 42, x2: 475, y2: 525, telegraph: 0, active: true, life: 28, width: 16, source: 'CLAPPER LANCE', grazeCd: 0 });
  engine.starbursts.push({ x: 595, y: 445, r: 58, color: '#ff444f', life: 12, maxLife: 16, rot: 0.4 });
  engine.causeOfDeath = { source: 'CLAPPER LANCE', timing: '28ms LATE ON PARRY', detail: '28ms LATE ON PARRY · FIX: Blink-Dash [Shift / RMB] crosses active beams cleanly or Parry inside golden ring!', x: 595, y: 445, wave: 7 };
  if (engine.renderer) { engine.renderer.render(engine); engine.renderer.captureKillCam(engine, engine.causeOfDeath); }
  engine.newHighScore = true; engine.insertScore('NFD'); engine.state = 'gameover';
}
