// Deterministic 60Hz simulation engine, wave/wager progression, kill-cam snapshot & leaderboard.

import { ARENA, DEFAULT_LEADERBOARD, PLAYER_CFG, scoreRank } from './constants.js';
import { computeRelicMods, generateWagerChoices } from './relics.js';
import { createEnemy, resetEntityIds, spawnWaveEntities, updateBoss, updateEnemies } from './enemies.js';
import { spawnIngot, spawnParticles, spawnPopup, spawnStarburst, updateCombat } from './combat.js';

const STORAGE_KEY = 'cinderbell_leaderboard_v1';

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
    this.leaderboard = this.loadLeaderboard();
    this.state = 'title';
    this.resetRun(1, 'title');
  }

  loadLeaderboard() {
    try {
      const p = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (Array.isArray(p) && p.length) return p.slice(0, 5);
    } catch {}
    return DEFAULT_LEADERBOARD.map((r) => ({ ...r }));
  }

  saveLeaderboard() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.leaderboard.slice(0, 5))); } catch {} }
  bestScore() { return Math.max(this.score || 0, this.leaderboard[0]?.score || 0); }

  resetRun(seed = this.seed, targetState = 'playing') {
    this.seed = seed; this.rng = mulberry32(seed); resetEntityIds();
    this.state = targetState; this.frame = 0; this.hitStop = 0; this.screenShake = 0;
    this.score = 0; this.wave = 1; this.waveTitle = 'Kindling Courtyard'; this.waveTotalFoes = 1;
    this.waveStartScore = 0; this.waveHistory = []; this.heldRelics = [];
    this.mods = computeRelicMods(this.heldRelics);
    this.wager = { id: 'safe', name: 'STANDARD TEMPER', mult: 1.0, densityMult: 1.0, cursedOneHp: false };
    this.wagerChoices = []; this.wagerSummary = null; this.causeOfDeath = null;
    this.killCamCaptured = false; this.newHighScore = false; this.banner = null;

    this.player = {
      x: ARENA.cx, y: ARENA.cy + 110, vx: 0, vy: 0, aimAngle: -Math.PI * 0.5,
      lives: PLAYER_CFG.maxLives, maxLives: PLAYER_CFG.maxLives, credits: 3,
      chain: 1, chainTimer: 0, risk: 1.0, peakRisk: 1.0, wavePeakRisk: 1.0, bellMeter: 35,
      dashPips: 2, dashRechargeTimer: PLAYER_CFG.dashCooldownFrames, dashFrames: 0, dashVx: 0, dashVy: 0,
      strikeActive: 0, parryWindow: 0, strikeCooldown: 0, strikeAngle: -Math.PI * 0.5, swingDir: 1,
      strikeCount: 0, strikeBuffer: 0, dashBuffer: 0, strikeHitIds: new Set(), invulnFrames: 45,
      lastStrikeFrame: -999, lastDashFrame: -999, parries: 0, grazes: 0, kills: 0, tollsUsed: 0,
      waveHitsTaken: 0, amberWardReady: false,
      scarf: Array.from({ length: 8 }, () => ({ x: ARENA.cx, y: ARENA.cy + 110 })),
    };
    this.enemies = []; this.boss = null; this.bullets = []; this.beams = []; this.hazards = [];
    this.ingots = []; this.particles = []; this.starbursts = []; this.rings = [];
    this.grazeArcs = []; this.afterimages = []; this.popups = [];
    spawnWaveEntities(this, 1);
  }

  startPlay() { this.audio.unlock(); this.resetRun(this.seed, 'playing'); this.audio.playBell(440, 0.7, 0.45); this.spawnBanner('WAVE 1 · RING THE BELL!', '#ffd85c', 80); }
  instantRestart() { this.audio.unlock(); this.resetRun(this.seed, 'playing'); this.audio.playBell(520, 0.5, 0.35); this.spawnBanner('INSTANT RESTART · WAVE 1', '#ffd85c', 65); }
  togglePause() { if (this.state === 'playing') this.state = 'paused'; else if (this.state === 'paused') this.state = 'playing'; }
  spawnBanner(text, color = '#ffd85c', life = 85, sub = '') { this.banner = { text, sub, color, life, maxLife: life }; }

  addScore(base) {
    const pts = Math.round(base * (this.wager?.mult || 1.0) * this.player.risk * (1 + (this.player.chain - 1) * 0.14));
    this.score += pts; return pts;
  }

  damageEnemy(e, dmg, isParried = false, label = '') {
    if (e.hp <= 0) return;
    if (e.armored && !e.armorCracked && !isParried) {
      e.flash = 6; spawnParticles(this, e.x, e.y, 6, '#e5c67a', 150, 3);
      spawnPopup(this, e.x, e.y - 24, 'ARMORED! PARRY BOLT', '#ffd452', 0.9); this.audio.playAnvil(0.95); return;
    }
    if (e.armored && !e.armorCracked && isParried) {
      e.armorCracked = true; spawnStarburst(this, e.x, e.y, 70, '#ffe066', 18);
      spawnPopup(this, e.x, e.y - 30, 'ARMOR SHATTERED!', '#ffd85c', 1.15); dmg = Math.round(dmg * 1.45);
    }
    e.hp -= dmg; e.flash = 7;
    if (isParried) this.hitStop = Math.max(this.hitStop, 5);
    spawnParticles(this, e.x, e.y, isParried ? 14 : 7, isParried ? '#ffe073' : '#ff8c42', 210, 4);

    if (e.hp <= 0) {
      this.player.kills++;
      this.player.chain = Math.min(PLAYER_CFG.maxChain, this.player.chain + 1);
      this.player.chainTimer = Math.round(PLAYER_CFG.chainDecayFrames * this.mods.chainDecayScale);
      this.player.bellMeter = Math.min(100, this.player.bellMeter + 8 * this.mods.bellGainMult);
      const pts = this.addScore(e.score * (isParried ? 1.5 : 1.0));
      spawnStarburst(this, e.x, e.y, isParried ? 62 : 44, isParried ? '#ffe066' : '#ff8840', 14);
      spawnPopup(this, e.x, e.y - 18, `+${pts.toLocaleString()}`, isParried ? '#ffd85c' : '#fff4d6', isParried ? 1.1 : 0.92, isParried ? label : '');
      spawnIngot(this, e.x, e.y, 400); this.audio.playEnemyBreak();
      if (e.type === 'crucible_splitter' && !e.isShard && !isParried) {
        for (const sgn of [-1, 1]) this.enemies.push(createEnemy('slag_beetle', e.x + sgn * 22, e.y, 0.65, { name: 'Ember Shard', radius: 12, speed: 145, score: 180, isShard: true }));
      }
    }
  }

  damageBoss(dmg, isParried = false) {
    const b = this.boss; if (!b || b.hp <= 0) return;
    const fin = Math.round(dmg * (isParried ? 2.5 : b.crackedFrames > 0 ? 1.35 : 1.0));
    b.hp = Math.max(0, b.hp - fin); b.flash = 8;
    if (isParried) {
      this.hitStop = Math.max(this.hitStop, 7); this.screenShake = Math.max(this.screenShake, 9);
      spawnStarburst(this, b.x, b.y + 10, 92, '#ffe066', 20);
      spawnPopup(this, b.x, b.y - 44, `-${fin} CRACKED!`, '#ffd85c', 1.3, '×2.5 RESONANCE DMG');
    } else spawnParticles(this, b.x, b.y, 8, '#ff9447', 210, 4);
    if (b.hp <= 0) {
      const pts = this.addScore(b.score);
      this.hitStop = 16; this.screenShake = 18;
      spawnStarburst(this, b.x, b.y, 150, '#ffe066', 30); spawnParticles(this, b.x, b.y, 42, '#ffbc42', 340, 6);
      for (let i = 0; i < 6; i++) spawnIngot(this, b.x + (this.rng() - 0.5) * 90, b.y + (this.rng() - 0.5) * 70, 800);
      this.spawnBanner(`${b.name} SHATTERED! +${pts.toLocaleString()}`, '#ffd85c', 110); this.audio.playTollSuper();
    }
  }

  openWagerModal() {
    const gain = this.score - this.waveStartScore, fl = this.player.waveHitsTaken === 0;
    const bonus = this.addScore(fl ? 2400 : 1200);
    this.waveHistory.push({ wave: this.wave, score: this.score, peakRisk: Math.max(this.player.wavePeakRisk, this.player.risk) });
    this.wagerSummary = { clearedWave: this.wave, waveScoreGain: gain, clearBonus: bonus, flawless: fl, parries: this.player.parries, peakRisk: this.player.wavePeakRisk };
    this.wagerChoices = generateWagerChoices(this.heldRelics, this.rng);
    this.state = 'wager'; this.audio.playWager();
  }

  pickWager(idx) {
    if (this.state !== 'wager') return;
    const ch = this.wagerChoices[idx]; if (!ch) return;
    this.wager = ch;
    for (const r of ch.relics) if (!this.heldRelics.includes(r.id)) this.heldRelics.push(r.id);
    this.mods = computeRelicMods(this.heldRelics);
    if (ch.heal > 0) this.player.lives = Math.min(this.player.maxLives, this.player.lives + ch.heal);
    if (ch.cursedOneHp) { this.player.savedLives = this.player.lives; this.player.lives = 1; }
    else if (this.player.savedLives) { this.player.lives = Math.max(this.player.lives, this.player.savedLives); this.player.savedLives = 0; }
    if (ch.startBellFull) this.player.bellMeter = 100;
    this.player.dashPips = this.mods.maxDashPips; this.player.amberWardReady = this.mods.amberWard;
    this.player.waveHitsTaken = 0; this.player.wavePeakRisk = this.player.risk;
    this.wave++; this.waveStartScore = this.score;
    this.bullets = []; this.beams = []; this.hazards = [];
    spawnWaveEntities(this, this.wave);
    if (ch.id === 'stoke') for (let i = 0; i < 4; i++) spawnIngot(this, ARENA.cx + (i - 1.5) * 65, ARENA.cy + 145, 600);
    this.state = 'playing'; this.audio.playBell(540, 0.65, 0.45);
    this.spawnBanner(`WAVE ${this.wave} · ${ch.name} (${ch.multLabel})`, '#ffd85c', 90);
  }

  triggerGameOver(cause) {
    this.causeOfDeath = cause;
    this.waveHistory.push({ wave: this.wave, score: this.score, peakRisk: Math.max(this.player.wavePeakRisk, this.player.risk) });
    if (this.renderer) { this.renderer.render(this); this.renderer.captureKillCam(this, cause); this.killCamCaptured = true; }
    this.newHighScore = this.score > (this.leaderboard[0]?.score || 0);
    this.insertScore('NFD'); this.state = 'gameover'; this.audio.playGameOver();
  }

  insertScore(init = 'NFD') {
    const clean = (init || 'NFD').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3) || 'NFD';
    const base = this.leaderboard.filter((r) => !r.isCurrent);
    base.push({ initials: clean, score: this.score, wave: this.wave, isCurrent: true, rank: scoreRank(this.score) });
    base.sort((a, b) => b.score - a.score);
    this.leaderboard = base.slice(0, 5); this.saveLeaderboard();
  }

  step(input) {
    if (this.state !== 'playing') return;
    this.frame++;
    if (this.screenShake > 0) this.screenShake = this.screenShake * 0.84 < 0.25 ? 0 : this.screenShake * 0.84;
    if (this.banner && --this.banner.life <= 0) this.banner = null;
    this._tickFx();
    if (this.hitStop > 0) { this.hitStop--; return; }
    this.player.wavePeakRisk = Math.max(this.player.wavePeakRisk, this.player.risk);
    updateCombat(this, input);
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
