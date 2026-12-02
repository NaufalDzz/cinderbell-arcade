// Player Bellsmith movement, Blink-Dash, Bell Strike arc, Perfect Parry reflection, Toll Super, and damage tracking.

import { ARENA, DT, PLAYER_CFG } from './constants.js';
import { triggerBellHarmonicChain } from './bell-resonance-waves.js';
import { updateGrazeAndIngots } from './graze-overdrive-heat.js';
import { updateBulletsAndBeams } from './projectile-collision-solver.js';

export function hurtPlayer(engine, sourceName, tip) {
  const p = engine.player;
  if (p.invulnFrames > 0 || p.dashFrames > 0 || engine.state !== 'playing') return;
  if (p.amberWardReady) {
    p.amberWardReady = false; p.invulnFrames = 55;
    engine.spawnStarburst(p.x, p.y, 70, '#8db4ff', 14);
    engine.spawnPopup(p.x, p.y - 28, 'AMBER WARD BLOCKED!', '#9bc0ff', 1.05);
    engine.audio.playAnvil(1.1);
    return;
  }

  p.lives--; p.waveHitsTaken++; p.invulnFrames = PLAYER_CFG.invulnHitFrames;
  p.heat = Math.max(1.0, +(p.heat * 0.55).toFixed(2));
  p.chain = Math.max(1, Math.floor(p.chain * 0.5));
  engine.screenShake = Math.max(engine.screenShake, 12);
  engine.hitStop = Math.max(engine.hitStop, 6);
  engine.spawnStarburst(p.x, p.y, 82, '#ff4d4d', 16);
  engine.spawnParticles(p.x, p.y, 18, '#ff6a3d', 240, 4.5);
  engine.audio.playHurt();

  if (p.lives <= 0) {
    const framesLate = Math.max(1, Math.min(9, engine.frame - p.lastStrikeFrame));
    const timing = framesLate <= 8 ? `${Math.round(framesLate * 16.67)}ms LATE ON PARRY` : 'NO PARRY INPUT';
    engine.triggerGameOver({ source: sourceName, timing, detail: `${timing} · ${tip}`, x: p.x, y: p.y, wave: engine.wave });
  }
}

export function updateCombat(engine, input) {
  const p = engine.player;
  p.aimAngle = Math.atan2(input.mouseY - p.y, input.mouseX - p.x);
  if (p.invulnFrames > 0) p.invulnFrames--;
  if (p.strikeCooldown > 0) p.strikeCooldown--;
  if (p.strikeActive > 0) p.strikeActive--;
  if (p.parryWindow > 0) p.parryWindow--;

  if (p.dashPips < engine.mods.maxDashPips && --p.dashRechargeTimer <= 0) {
    p.dashPips++; p.dashRechargeTimer = Math.round(PLAYER_CFG.dashCooldownFrames * engine.mods.dashCdScale);
  }
  p.strikeBuffer = input.strikePressed ? PLAYER_CFG.inputBufferFrames : Math.max(0, p.strikeBuffer - 1);
  p.dashBuffer = input.dashPressed ? PLAYER_CFG.inputBufferFrames : Math.max(0, p.dashBuffer - 1);

  if (input.superPressed && p.bellMeter >= 100) {
    p.bellMeter = 0; p.tollsUsed++; engine.hitStop = 10; engine.screenShake = 16;
    triggerBellHarmonicChain(engine, p.x, p.y, 'toll');
    engine.audio.playTollSuper();
    engine.spawnBanner('THE GREAT BELL TOLLS!', '#ffd86b', 72, 'ALL 3 BELLS RESONATE · SLAG QUENCHED');
  }

  if (p.dashBuffer > 0 && p.dashPips > 0 && p.dashFrames === 0) {
    p.dashBuffer = 0; p.dashPips--; p.dashFrames = PLAYER_CFG.dashFrames; p.lastDashFrame = engine.frame;
    let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0), dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    const len = Math.hypot(dx, dy);
    if (len > 0) { dx /= len; dy /= len; } else { dx = Math.cos(p.aimAngle); dy = Math.sin(p.aimAngle); }
    const spd = PLAYER_CFG.dashDist / (PLAYER_CFG.dashFrames * DT);
    p.dashVx = dx * spd; p.dashVy = dy * spd; engine.audio.playDash();
  }

  if (p.strikeBuffer > 0 && p.strikeCooldown === 0) {
    p.strikeBuffer = 0; p.strikeActive = PLAYER_CFG.strikeActiveFrames;
    p.parryWindow = PLAYER_CFG.parryWindowFrames + engine.mods.parryBonusFrames;
    p.strikeCooldown = Math.round(PLAYER_CFG.strikeCooldownFrames * engine.mods.strikeCdScale);
    p.strikeAngle = p.aimAngle; p.swingDir *= -1; p.strikeCount++; p.lastStrikeFrame = engine.frame;
    p.strikeHitIds.clear(); engine.audio.playStrike();
    if (engine.mods.aftershockGong && p.strikeCount % 3 === 0) {
      engine.rings.push({ x: p.x, y: p.y, r: 16, maxR: 155, color: '#ff8a3d', life: 18, maxLife: 18 });
      for (const e of engine.enemies) if (Math.hypot(e.x - p.x, e.y - p.y) <= 155) engine.damageEnemy(e, 26, false);
    }
  }

  if (p.dashFrames > 0) {
    p.x += p.dashVx * DT; p.y += p.dashVy * DT; p.dashFrames--;
    engine.afterimages.push({ x: p.x, y: p.y, angle: p.aimAngle, life: 12, maxLife: 12 });
  } else {
    let mx = (input.right ? 1 : 0) - (input.left ? 1 : 0), my = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    const len = Math.hypot(mx, my); if (len > 0) { mx /= len; my /= len; }
    p.x += mx * PLAYER_CFG.speed * DT; p.y += my * PLAYER_CFG.speed * DT;
  }
  p.x = Math.max(ARENA.x + 22, Math.min(ARENA.right - 22, p.x));
  p.y = Math.max(ARENA.y + 22, Math.min(ARENA.bottom - 22, p.y));

  p.scarf[0].x = p.x; p.scarf[0].y = p.y;
  for (let i = 1; i < p.scarf.length; i++) {
    p.scarf[i].x += (p.scarf[i - 1].x - p.scarf[i].x) * 0.42;
    p.scarf[i].y += (p.scarf[i - 1].y - p.scarf[i].y) * 0.42;
  }

  if (p.strikeActive > 0) resolveBellStrike(engine);
  updateBulletsAndBeams(engine, hurtPlayer);
  updateGrazeAndIngots(engine);
}

function resolveBellStrike(engine) {
  const p = engine.player, reach = PLAYER_CFG.strikeRange;
  const halfArc = (PLAYER_CFG.strikeArc + engine.mods.strikeArcBonus) * 0.5;
  const inArc = (tx, ty, pad = 0) => {
    const d = Math.hypot(tx - p.x, ty - p.y);
    if (d > reach + pad) return false;
    const da = Math.abs(Math.atan2(Math.sin(Math.atan2(ty - p.y, tx - p.x) - p.strikeAngle), Math.cos(Math.atan2(ty - p.y, tx - p.x) - p.strikeAngle)));
    return da <= halfArc || d < 32;
  };

  for (const e of engine.enemies) {
    if (!p.strikeHitIds.has(e.id) && inArc(e.x, e.y, e.radius)) {
      p.strikeHitIds.add(e.id); engine.damageEnemy(e, Math.round(32 * engine.mods.strikeDmgMult), false);
    }
  }
  if (engine.boss && !p.strikeHitIds.has('boss') && inArc(engine.boss.x, engine.boss.y, engine.boss.radius)) {
    p.strikeHitIds.add('boss'); engine.damageBoss(Math.round(28 * engine.mods.strikeDmgMult), false);
  }
  for (const bell of engine.bells) {
    if (bell.cooldown === 0 && !p.strikeHitIds.has(bell.id) && inArc(bell.x, bell.y, bell.radius + 12)) {
      p.strikeHitIds.add(bell.id); triggerBellHarmonicChain(engine, bell.x, bell.y, 'bell');
    }
  }

  if (p.parryWindow <= 0) return;
  let parriedCount = 0;
  for (const b of engine.bullets) {
    if (!b.fromEnemy || !b.parryable || !inArc(b.x, b.y, b.r + 22)) continue;
    parriedCount++; b.fromEnemy = false; b.parried = true; b.pierce = 3;
    const spd = Math.max(580, Math.hypot(b.vx, b.vy) * 2.5 * engine.mods.boltSpeedMult);
    b.vx = Math.cos(p.aimAngle) * spd; b.vy = Math.sin(p.aimAngle) * spd; b.r = Math.max(b.r + 2, 10); b.life = 130;
    if (engine.mods.splitChime) {
      for (const off of [-0.14, 0.14]) {
        engine.bullets.push({ ...b, vx: Math.cos(p.aimAngle + off) * spd * 0.96, vy: Math.sin(p.aimAngle + off) * spd * 0.96, pierce: 2, life: 110 });
      }
    }
  }
  if (parriedCount > 0) {
    p.parries += parriedCount; p.parryAttempts = (p.parryAttempts || 0) + 1;
    p.chain = Math.min(PLAYER_CFG.maxChain, p.chain + parriedCount * 2);
    p.chainTimer = Math.round(PLAYER_CFG.chainDecayFrames * engine.mods.chainDecayScale);
    p.heat = Math.min(PLAYER_CFG.maxHeat, +(p.heat + 0.55 * parriedCount).toFixed(2));
    p.bellMeter = Math.min(100, p.bellMeter + 16 * parriedCount * engine.mods.bellGainMult);
    engine.hitStop = Math.max(engine.hitStop, 7); engine.screenShake = Math.max(engine.screenShake, 10);
    const pts = engine.addScore(1800 * parriedCount);
    const ox = p.x + Math.cos(p.strikeAngle) * 40, oy = p.y + Math.sin(p.strikeAngle) * 40;
    engine.spawnStarburst(ox, oy, 108, '#ffe27a', 18);
    engine.spawnPopup(p.x, p.y - 44, `PERFECT PARRY +${pts.toLocaleString()}`, '#ffd86b', 1.2, `×${p.heat.toFixed(1)} HEAT · BOLT ×2.5`);
    engine.audio.playParry(p.chain);
    triggerBellHarmonicChain(engine, ox, oy, 'parry');
  }
}
