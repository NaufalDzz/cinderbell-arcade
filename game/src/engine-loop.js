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
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class CinderbellEngine {
  constructor(audio, renderer) {
    this.audio = audio; this.renderer = renderer;
    this.seed = 1; this.rng = mulberry32(1);
    this.leaderboard = loadLeaderboard();
    this.resetRun(1, 'playing');
  }

  bestScore() { return Math.max(this.score || 0, this.leaderboard[0]?.score || 0); }

  resetRun(seed = this.seed, targetState = 'playing') {
    this.seed = seed; this.rng = mulberry32(seed); resetEntityIds();
    this.state = targetState; this.frame = 0; this.hitStop = 0; this.screenShake = 0;
    this.score = 0; this.wave = 1; this.waveTitle = 'Kindling Nave'; this.waveTotalFoes = 1;
    this.waveStartScore = 0; this.waveHistory = []; this.heldRelics = [];
    this.wager = { id: 'temper', name: 'STANDARD TEMPER', mult: 1.0, densityMult: 1.0, fireRateMult: 1.0, waveRadiusMult: 1.0, grazeHeatMult: 1.0 };
    this.mods = computeRelicMods(this.heldRelics, this.wager);
    this.wagerChoices = []; this.wagerSummary = null; this.causeOfDeath = null;
    this.killCamCaptured = false; this.newHighScore = false; this.banner = null;

    this.player = {
      x: ARENA.cx, y: ARENA.cy + 85, vx: 0, vy: 0, aimAngle: -Math.PI * 0.5,
      lives: PLAYER_CFG.maxLives, maxLives: PLAYER_CFG.maxLives, credits: 3,
      chain: 1, chainTimer: 0, heat: 1.0, peakHeat: 1.0, wavePeakHeat: 1.0, bellMeter: 45,
      dashPips: 2, dashRechargeTimer: PLAYER_CFG.dashCooldownFrames, dashFrames: 0, dashVx: 0, dashVy: 0,
      strikeActive: 0, parryWindow: 0, strikeCooldown: 0, strikeAngle: -Math.PI * 0.5, swingDir: 1,
      strikeCount: 0, strikeBuffer: 0, dashBuffer: 0, strikeHitIds: new Set(), invulnFrames: 45,
      lastStrikeFrame: -999, lastDashFrame: -999, slagBurnTicks: 0,
      parries: 0, parryAttempts: 0, grazes: 0, kills: 0, tollsUsed: 0, waveHitsTaken: 0,
      amberWardReady: false,
      scarf: Array.from({ length: 9 }, () => ({ x: ARENA.cx, y: ARENA.cy + 85 })),
    };

    this.bells = createArenaBells();
    this.moltenLanes = []; this.harmonicArcs = []; this.enemies = []; this.boss = null;
    this.bullets = []; this.beams = []; this.hazards = []; this.ingots = [];
    this.particles = []; this.starbursts = []; this.rings = []; this.grazeArcs = [];
    this.afterimages = []; this.popups = [];
    spawnWaveEntities(this, 1);
  }

  instantRestart() {
    this.audio.unlock(); this.resetRun(this.seed, 'playing');
    this.audio.playBell(520, 0.55, 0.36);
    this.spawnBanner('WAVE 1 · STRIKE BELLS & PARRY ORBS', '#ffd86b', 95, 'WASD Move · LMB/Space Parry · Shift Dash · E Toll');
  }

  togglePause() { this.state = this.state === 'playing' ? 'paused' : this.state === 'paused' ? 'playing' : this.state; }
  spawnBanner(text, color = '#ffd86b', life = 85, sub = '') { this.banner = { text, sub, color, life, maxLife: life }; }

  spawnParticles(x, y, count, color, speed = 180, size = 3.5) {
    for (let i = 0; i < count; i++) {
      const a = this.rng() * Math.PI * 2, sp = speed * (0.35 + this.rng() * 0.75);
      this.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, color, size: size * (0.7 + this.rng() * 0.6), life: 16 + Math.floor(this.rng() * 14), maxLife: 30 });
    }
  }

  spawnStarburst(x, y, radius, color = '#ffe066', life = 16) {
    this.starbursts.push({ x, y, r: radius, color, life, maxLife: life, rot: this.rng() * Math.PI });
  }

  spawnPopup(x, y, text, color = '#ffd86b', scale = 1.0, sub = '') {
    this.popups.push({ x, y, text, sub, color, scale, vy: -46, life: 52, maxLife: 52 });
  }

  addScore(base) {
    const pts = Math.round(base * (this.wager?.mult || 1.0) * this.player.heat * (1 + (this.player.chain - 1) * 0.14));
    this.score += pts; return pts;
  }

  damageEnemy(e, dmg, isParried = false, label = '') { applyEnemyDamage(this, e, dmg, isParried, label); }
  damageBoss(dmg, isParried = false) { applyBossDamage(this, dmg, isParried); }
  openWagerModal() { openBetweenWaveWager(this); }
  pickWager(idx) { commitWagerChoice(this, idx); }
  insertScore(init = 'NFD') { insertScoreEntry(this, init); }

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
    for (let i = this.particles.length - 1; i >= 0; i--) { const pt = this.particles[i]; pt.x += pt.vx / 60; pt.y += pt.vy / 60; pt.vx *= 0.92; pt.vy *= 0.92; if (--pt.life <= 0) this.particles.splice(i, 1); }
    for (let i = this.starbursts.length - 1; i >= 0; i--) if (--this.starbursts[i].life <= 0) this.starbursts.splice(i, 1);
    for (let i = this.rings.length - 1; i >= 0; i--) { const r = this.rings[i]; r.life--; r.r = r.maxR * (1 - r.life / r.maxLife); if (r.life <= 0) this.rings.splice(i, 1); }
    for (let i = this.grazeArcs.length - 1; i >= 0; i--) if (--this.grazeArcs[i].life <= 0) this.grazeArcs.splice(i, 1);
    for (let i = this.afterimages.length - 1; i >= 0; i--) if (--this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
    for (let i = this.popups.length - 1; i >= 0; i--) { const pp = this.popups[i]; pp.y += pp.vy / 60; pp.vy *= 0.94; if (--pp.life <= 0) this.popups.splice(i, 1); }
  }
}
