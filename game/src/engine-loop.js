// Deterministic 60Hz CinderbellEngine simulation loop, PRNG, VFX ticking, and state lifecycle.
import { ARENA, PLAYER_CFG } from './constants.js';
import { computeRelicMods } from './relic-synergy-forge.js';
import { createArenaBells, updateBells } from './bell-resonance-waves.js';
import { updateMoltenLanes } from './molten-slag-hazards.js';
import { updateCombat } from './parry-bolts-and-deflection.js';
import { resetEntityIds, spawnWaveEntities, updateEnemies } from './enemy-archetypes.js';
import { updateBoss } from './boss-foundry-phases.js';
import { applyBossDamage, applyEnemyDamage, commitWagerChoice, insertScoreEntry, loadLeaderboard, openBetweenWaveWager } from './score-and-progression.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export class CinderbellEngine {
  constructor(audio, renderer) { this.audio = audio; this.renderer = renderer; this.seed = 1; this.rng = mulberry32(1); this.leaderboard = loadLeaderboard(); this.resetRun(1, 'playing'); }
  bestScore() { return Math.max(this.score || 0, this.leaderboard[0]?.score || 0); }

  resetRun(seed = this.seed, targetState = 'playing') {
    this.seed = seed; this.rng = mulberry32(seed); resetEntityIds();
    Object.assign(this, { state: targetState, frame: 0, hitStop: 0, screenShake: 0, eclipseMode: false, score: 0, wave: 1, waveTitle: 'Kindling Nave', waveTotalFoes: 1, waveStartScore: 0, waveHistory: [], heldRelics: [], wagerChoices: [], wagerSummary: null, causeOfDeath: null, killCamCaptured: false, newHighScore: false, banner: null, moltenLanes: [], harmonicArcs: [], enemies: [], boss: null, bullets: [], beams: [], hazards: [], ingots: [], particles: [], starbursts: [], rings: [], grazeArcs: [], afterimages: [], popups: [] });
    this.wager = { id: 'temper', name: 'SAFE TEMPER', mult: 1, densityMult: 1, fireRateMult: 1, waveRadiusMult: 1, grazeHeatMult: 1 };
    this.mods = computeRelicMods(this.heldRelics, this.wager);
    this.player = { x: ARENA.cx, y: ARENA.cy + 85, vx: 0, vy: 0, aimAngle: -Math.PI * 0.5, lives: PLAYER_CFG.maxLives, maxLives: PLAYER_CFG.maxLives, credits: 3, chain: 1, chainTimer: 0, heat: 1, peakHeat: 1, wavePeakHeat: 1, bellMeter: 45, dashPips: 2, dashRechargeTimer: PLAYER_CFG.dashCooldownFrames, dashFrames: 0, dashVx: 0, dashVy: 0, strikeActive: 0, parryWindow: 0, strikeCooldown: 0, strikeAngle: -Math.PI * 0.5, swingDir: 1, strikeCount: 0, strikeBuffer: 0, dashBuffer: 0, strikeHitIds: new Set(), invulnFrames: 45, lastStrikeFrame: -999, lastDashFrame: -999, slagBurnTicks: 0, parries: 0, parryAttempts: 0, grazes: 0, kills: 0, tollsUsed: 0, waveHitsTaken: 0, amberWardReady: false, scarf: Array.from({ length: 10 }, () => ({ x: ARENA.cx, y: ARENA.cy + 85 })) };
    this.bells = createArenaBells(); spawnWaveEntities(this, 1);
  }

  instantRestart() { this.audio.unlock(); this.resetRun(this.seed, 'playing'); this.audio.playBell(520, 0.55, 0.36); this.spawnBanner('WAVE 1 · STRIKE BELLS & PARRY ORBS', '#ffd86b', 95, 'WASD Move · LMB/Space Parry · Shift Dash · E Toll'); }
  togglePause() { this.state = this.state === 'playing' ? 'paused' : this.state === 'paused' ? 'playing' : this.state; }
  spawnBanner(text, color = '#ffd86b', life = 85, sub = '') { this.banner = { text, sub, color, life, maxLife: life }; }
  spawnParticles(x, y, n, color, spd = 180, sz = 3.5) { for (let i = 0; i < n; i++) { const a = this.rng() * Math.PI * 2, s = spd * (0.35 + this.rng() * 0.75); this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, color, size: sz * (0.7 + this.rng() * 0.6), life: 16 + Math.floor(this.rng() * 14), maxLife: 30, shard: i % 3 === 0, rot: a }); } }
  spawnStarburst(x, y, r, color = '#ffe066', life = 16) { this.starbursts.push({ x, y, r, color, life, maxLife: life, rot: this.rng() * Math.PI }); }
  spawnPopup(x, y, text, color = '#ffd86b', scale = 1, sub = '') { this.popups.push({ x, y, text, sub, color, scale, vy: -46, life: 52, maxLife: 52 }); }
  addScore(b) { const pts = Math.round(b * (this.wager?.mult || 1) * this.player.heat * (1 + (this.player.chain - 1) * 0.14)); this.score += pts; return pts; }
  damageEnemy(e, d, p = false, l = '') { applyEnemyDamage(this, e, d, p, l); }
  damageBoss(d, p = false) { applyBossDamage(this, d, p); }
  openWagerModal() { openBetweenWaveWager(this); }
  pickWager(i) { commitWagerChoice(this, i); }
  insertScore(i = 'NFD') { insertScoreEntry(this, i); }

  triggerGameOver(cause) {
    this.causeOfDeath = cause;
    this.waveHistory.push({ wave: this.wave, score: this.score, peakHeat: Math.max(this.player.wavePeakHeat, this.player.heat) });
    if (this.renderer) { this.renderer.render(this); this.renderer.captureKillCam(this, cause); this.killCamCaptured = true; }
    this.newHighScore = this.score > (this.leaderboard[0]?.score || 0);
    this.insertScore('NFD'); this.state = 'gameover'; this.audio.playGameOver();
  }

  step(input) {
    if (this.state !== 'playing') return;
    this.frame++;
    if (this.screenShake > 0) this.screenShake = this.screenShake * 0.84 < 0.25 ? 0 : this.screenShake * 0.84;
    if (this.banner && --this.banner.life <= 0) this.banner = null;
    this._tickFx();
    if (this.hitStop > 0) { this.hitStop--; return; }
    updateBells(this); updateMoltenLanes(this); updateCombat(this, input);
    if (this.state !== 'playing') return;
    updateEnemies(this); updateBoss(this);
    this.enemies = this.enemies.filter((e) => e.hp > 0);
    if (this.boss && this.boss.hp <= 0) this.boss = null;
    if (this.enemies.length === 0 && !this.boss) this.openWagerModal();
  }

  _tickFx() {
    for (const [arr, fn] of [[this.particles, (p) => { p.x += p.vx / 60; p.y += p.vy / 60; p.vx *= 0.92; p.vy *= 0.92; }], [this.starbursts], [this.rings, (r) => { r.r = r.maxR * (1 - r.life / r.maxLife); }], [this.grazeArcs], [this.afterimages], [this.popups, (p) => { p.y += p.vy / 60; p.vy *= 0.94; }]]) {
      for (let i = arr.length - 1; i >= 0; i--) { if (--arr[i].life <= 0) arr.splice(i, 1); else fn?.(arr[i]); }
    }
  }
}
