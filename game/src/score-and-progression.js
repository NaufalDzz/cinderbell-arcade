// Wave transitions, Foundry Wager resolution, enemy/boss damage scoring, and local hall persistence.

import { ARENA, DEFAULT_LEADERBOARD, PLAYER_CFG, medalGrade } from './constants.js';
import { computeRelicMods } from './relic-synergy-forge.js';
import { generateWagerChoices } from './foundry-wager-dilemmas.js';
import { spawnMoltenLane } from './molten-slag-hazards.js';
import { spawnIngot } from './graze-overdrive-heat.js';
import { createEnemy, spawnWaveEntities } from './enemy-archetypes.js';

const STORAGE_KEY = 'cinderbell_v2_hall';

export function loadLeaderboard() {
  try {
    const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (Array.isArray(p) && p.length) return p.slice(0, 5);
  } catch {}
  return DEFAULT_LEADERBOARD.map((r) => ({ ...r }));
}

export function saveLeaderboard(board) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(board.slice(0, 5))); } catch {}
}

export function insertScoreEntry(engine, init = 'NFD') {
  const clean = (init || 'NFD').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3) || 'NFD';
  const base = engine.leaderboard.filter((r) => !r.isCurrent);
  base.push({ initials: clean, score: engine.score, wave: engine.wave, isCurrent: true, grade: medalGrade(engine.score).code });
  base.sort((a, b) => b.score - a.score);
  engine.leaderboard = base.slice(0, 5);
  saveLeaderboard(engine.leaderboard);
}

export function applyEnemyDamage(engine, e, dmg, isParried = false, label = '') {
  if (e.hp <= 0) return;
  if (e.armored && !e.armorCracked && !isParried) {
    e.flash = 6; engine.spawnParticles(e.x, e.y, 6, '#e5c67a', 150, 3);
    engine.spawnPopup(e.x, e.y - 26, 'ARMORED · PARRY ORB!', '#ffd86b', 0.9);
    engine.audio.playAnvil(0.95); return;
  }
  if (e.armored && !e.armorCracked && isParried) {
    e.armorCracked = true; engine.spawnStarburst(e.x, e.y, 76, '#ffe066', 18);
    engine.spawnPopup(e.x, e.y - 32, 'ARMOR SHATTERED!', '#ffd86b', 1.12);
    dmg = Math.round(dmg * 1.45);
  }
  e.hp -= dmg; e.flash = 7;
  if (isParried) engine.hitStop = Math.max(engine.hitStop, 5);
  engine.spawnParticles(e.x, e.y, isParried ? 14 : 7, isParried ? '#ffe073' : '#ff8c42', 210, 4);

  if (e.hp <= 0) {
    engine.player.kills++;
    engine.player.chain = Math.min(PLAYER_CFG.maxChain, engine.player.chain + 1);
    engine.player.chainTimer = Math.round(PLAYER_CFG.chainDecayFrames * engine.mods.chainDecayScale);
    engine.player.bellMeter = Math.min(100, engine.player.bellMeter + 8 * engine.mods.bellGainMult);
    const pts = engine.addScore(e.score * (isParried ? 1.5 : 1.0));
    engine.spawnStarburst(e.x, e.y, isParried ? 66 : 46, isParried ? '#ffe066' : '#ff8840', 14);
    engine.spawnPopup(e.x, e.y - 18, `+${pts.toLocaleString()}`, isParried ? '#ffd86b' : '#f6edd8', isParried ? 1.08 : 0.92, isParried ? label : '');
    spawnIngot(engine, e.x, e.y, 450); engine.audio.playEnemyBreak();
    if (e.type === 'crucible_pot' && !e.isShard && !isParried) {
      for (const sgn of [-1, 1]) {
        engine.enemies.push(createEnemy('slag_beetle', e.x + sgn * 24, e.y, 0.65, { name: 'Ember Shard', radius: 13, speed: 145, score: 180, isShard: true }));
      }
    }
  }
}

export function applyBossDamage(engine, dmg, isParried = false) {
  const b = engine.boss;
  if (!b || b.hp <= 0) return;
  const fin = Math.round(dmg * (isParried ? 2.5 : b.crackedFrames > 0 ? 1.35 : 1.0));
  b.hp = Math.max(0, b.hp - fin); b.flash = 8;
  if (isParried) {
    b.crackedFrames = 140; engine.hitStop = Math.max(engine.hitStop, 7); engine.screenShake = Math.max(engine.screenShake, 10);
    engine.spawnStarburst(b.x, b.y + 8, 102, '#ffe066', 20);
    engine.spawnPopup(b.x, b.y - 52, `-${fin} CORE CRACKED!`, '#ffd86b', 1.25, '×2.5 RESONANCE DMG');
  } else engine.spawnParticles(b.x, b.y, 8, '#ff9447', 210, 4);
  if (b.hp <= 0) {
    const pts = engine.addScore(b.score);
    engine.hitStop = 16; engine.screenShake = 18;
    engine.spawnStarburst(b.x, b.y, 160, '#ffe066', 28); engine.spawnParticles(b.x, b.y, 44, '#ffbc42', 350, 6);
    for (let i = 0; i < 6; i++) spawnIngot(engine, b.x + (engine.rng() - 0.5) * 100, b.y + (engine.rng() - 0.5) * 70, 900);
    engine.spawnBanner(`${b.name} SHATTERED! +${pts.toLocaleString()}`, '#ffd86b', 110); engine.audio.playTollSuper();
  }
}

export function openBetweenWaveWager(engine) {
  const gain = engine.score - engine.waveStartScore, fl = engine.player.waveHitsTaken === 0;
  const bonus = engine.addScore(fl ? 2600 : 1200);
  engine.waveHistory.push({ wave: engine.wave, score: engine.score, peakHeat: Math.max(engine.player.wavePeakHeat, engine.player.heat) });
  engine.wagerSummary = { clearedWave: engine.wave, waveScoreGain: gain, clearBonus: bonus, flawless: fl, parries: engine.player.parries, peakHeat: engine.player.wavePeakHeat };
  engine.wagerChoices = generateWagerChoices(engine);
  engine.state = 'wager'; engine.audio.playWager();
}

export function commitWagerChoice(engine, idx) {
  if (engine.state !== 'wager') return;
  const ch = engine.wagerChoices[idx]; if (!ch) return;
  engine.wager = ch;
  for (const r of ch.relics) if (!engine.heldRelics.includes(r.id)) engine.heldRelics.push(r.id);
  engine.mods = computeRelicMods(engine.heldRelics, ch);
  if (ch.resetHeat) engine.player.heat = 1.0;
  engine.player.maxLives = Math.max(1, PLAYER_CFG.maxLives + (ch.maxHullDelta || 0));
  if (ch.heal > 0) engine.player.lives = Math.min(engine.player.maxLives, engine.player.lives + ch.heal);
  engine.player.lives = Math.min(engine.player.lives, engine.player.maxLives);
  if (ch.startBellFull) engine.player.bellMeter = 100;
  engine.player.dashPips = engine.mods.maxDashPips; engine.player.amberWardReady = engine.mods.amberWard;
  engine.player.waveHitsTaken = 0; engine.player.wavePeakHeat = engine.player.heat;
  engine.wave++; engine.waveStartScore = engine.score;
  engine.bullets = []; engine.beams = []; engine.hazards = []; engine.moltenLanes = [];
  spawnWaveEntities(engine, engine.wave);
  if (ch.id === 'stoke' || ch.id === 'gambit') {
    spawnMoltenLane(engine, { orient: 'horizontal', y: ARENA.cy - 20, width: 62, telegraph: 30, life: 420 });
    if (ch.id === 'stoke') for (let i = 0; i < 4; i++) spawnIngot(engine, ARENA.cx + (i - 1.5) * 70, ARENA.cy + 145, 650);
  }
  engine.state = 'playing'; engine.audio.playBell(540, 0.65, 0.45);
  engine.spawnBanner(`WAVE ${engine.wave} · ${ch.name} (${ch.multLabel})`, '#ffd86b', 90);
}
