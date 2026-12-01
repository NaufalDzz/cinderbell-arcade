// Player movement, 6f input buffer, Bell Strike/Perfect Parry, Graze Ring, Blink-Dash, Toll Super & Death Telemetry.

import { ARENA, PLAYER_CFG } from './constants.js';
import { clampArena, fireEnemyBullet, nextEntityId } from './enemies.js';

function normAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function pointSegDist(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1, vy = y2 - y1, len2 = vx * vx + vy * vy || 1;
  const t = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / len2));
  const cx = x1 + vx * t, cy = y1 + vy * t;
  return { dist: Math.hypot(px - cx, py - cy), cx, cy };
}

export function spawnStarburst(engine, x, y, radius = 64, color = '#ffd85c', life = 18) {
  engine.starbursts.push({ x, y, radius, color, life, maxLife: life, rot: engine.rng() * Math.PI * 2, spikes: 14 });
}

export function spawnParticles(engine, x, y, count, color, speed = 190, size = 4) {
  for (let i = 0; i < count; i++) {
    const a = engine.rng() * Math.PI * 2, s = speed * (0.35 + engine.rng() * 0.85);
    engine.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, size: size * (0.7 + engine.rng() * 0.7), color, life: 16 + Math.floor(engine.rng() * 18), maxLife: 34 });
  }
}

export function spawnPopup(engine, x, y, text, color = '#ffd85c', scale = 1.0, sub = '') {
  engine.popups.push({ x, y, vy: -38, text, sub, color, scale, life: 48, maxLife: 48 });
}

export function spawnIngot(engine, x, y, value = 400) {
  engine.ingots.push({ id: nextEntityId(), x, y, vx: (engine.rng() - 0.5) * 90, vy: (engine.rng() - 0.5) * 90, value, life: 320, maxLife: 320 });
}

export function triggerStrike(engine) {
  const p = engine.player, m = engine.mods;
  p.strikeCount++;
  p.strikeActive = PLAYER_CFG.strikeActiveFrames;
  p.parryWindow = PLAYER_CFG.parryWindowFrames + m.parryBonusFrames;
  p.strikeCooldown = Math.round(PLAYER_CFG.strikeCooldownFrames * m.strikeCdScale);
  p.strikeAngle = p.aimAngle;
  p.swingDir *= -1;
  p.lastStrikeFrame = engine.frame;
  p.strikeHitIds.clear();
  engine.audio.playStrike();
  if (m.aftershockGong && p.strikeCount % 3 === 0) {
    engine.rings.push({ x: p.x, y: p.y, r: 16, maxR: 112, color: '#f5a936', life: 16, maxLife: 16 });
    for (const e of engine.enemies) {
      if (Math.hypot(e.x - p.x, e.y - p.y) <= 112 + e.radius) engine.damageEnemy(e, 24, false, 'AFTERSHOCK GONG');
    }
  }
}

export function triggerDash(engine, mx, my) {
  const p = engine.player, m = engine.mods;
  const dx = mx || my ? mx : Math.cos(p.aimAngle), dy = mx || my ? my : Math.sin(p.aimAngle);
  const len = Math.hypot(dx, dy) || 1, nx = dx / len, ny = dy / len;
  p.dashPips--; p.dashFrames = PLAYER_CFG.dashFrames;
  p.dashVx = (nx * PLAYER_CFG.dashDist) / (PLAYER_CFG.dashFrames / 60);
  p.dashVy = (ny * PLAYER_CFG.dashDist) / (PLAYER_CFG.dashFrames / 60);
  if (p.strikeCooldown > 6) p.strikeCooldown = 6;
  p.lastDashFrame = engine.frame;
  engine.audio.playDash();
  if (m.moltenTrail) {
    for (let i = 0; i < 3; i++) {
      engine.hazards.push({ id: nextEntityId(), kind: 'ember_pool', x: p.x + nx * i * 36, y: p.y + ny * i * 36, radius: 30, timer: 130, maxTimer: 130, friendly: true });
    }
  }
}

export function triggerTollSuper(engine) {
  const p = engine.player;
  if (p.bellMeter < 100) return false;
  p.bellMeter = 0; p.invulnFrames = Math.max(p.invulnFrames, 72); p.tollsUsed++;
  engine.hitStop = Math.max(engine.hitStop, 10); engine.screenShake = Math.max(engine.screenShake, 14);
  engine.audio.playTollSuper();
  const waves = engine.mods.bellChorus ? 2 : 1;
  for (let w = 0; w < waves; w++) {
    engine.rings.push({ x: p.x, y: p.y, r: 22, maxR: 540 - w * 80, color: '#ffd95e', life: 26 + w * 8, maxLife: 26 + w * 8, thick: 7 });
  }
  let n = 0;
  for (const b of engine.bullets) if (!b.friendly) { convertToResonanceBolt(engine, b, true); n++; }
  for (const e of engine.enemies) { e.armorCracked = true; engine.damageEnemy(e, 75 * waves, true, 'TOLL THE GREAT BELL'); }
  if (engine.boss && engine.boss.hp > 0) { engine.boss.crackedFrames = 180; engine.damageBoss(130 * waves, true); }
  spawnStarburst(engine, p.x, p.y, 128, '#ffe066', 24);
  engine.spawnBanner(n > 0 ? `GREAT BELL TOLLED · ${n} BOLTS REFLECTED!` : 'GREAT BELL TOLLED!', '#ffd85c', 95);
  return true;
}

export function convertToResonanceBolt(engine, b, silent = false) {
  const p = engine.player, m = engine.mods;
  let tx = b.x + Math.cos(p.aimAngle) * 280, ty = b.y + Math.sin(p.aimAngle) * 280, bestD = 9999;
  const list = engine.boss && engine.boss.hp > 0 ? [...engine.enemies, engine.boss] : engine.enemies;
  for (const c of list) {
    if (c.hp <= 0) continue;
    const d = Math.hypot(c.x - b.x, c.y - b.y);
    if (d < bestD) { bestD = d; tx = c.x; ty = c.y; }
  }
  const ang = Math.atan2(ty - b.y, tx - b.x);
  const spd = Math.max(580, Math.hypot(b.vx, b.vy) * 2.55) * m.boltSpeedMult;
  Object.assign(b, { friendly: true, kind: 'resonance_bolt', vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, radius: 12, color: '#fffdf2', core: '#ffd54f', pierce: 3, life: 150, dmg: 72, hasSplit: false });
  if (!silent) {
    p.parries++; p.chain = Math.min(PLAYER_CFG.maxChain, p.chain + 1);
    p.chainTimer = Math.round(PLAYER_CFG.chainDecayFrames * m.chainDecayScale);
    p.risk = Math.min(PLAYER_CFG.maxRisk, +(p.risk + 0.35).toFixed(2)); p.peakRisk = Math.max(p.peakRisk, p.risk);
    p.bellMeter = Math.min(100, p.bellMeter + 18 * m.bellGainMult);
    const pts = engine.addScore(650);
    engine.hitStop = Math.max(engine.hitStop, 9); engine.screenShake = Math.max(engine.screenShake, 8);
    spawnStarburst(engine, b.x, b.y, 82, '#ffd85c', 20); spawnParticles(engine, b.x, b.y, 16, '#ffe073', 280, 4.5);
    spawnPopup(engine, b.x, b.y - 26, `PERFECT PARRY! +${pts.toLocaleString()}`, '#ffd85c', 1.25, `${p.chain} CHAIN · ×${p.risk.toFixed(1)}`);
    engine.audio.playParry(p.chain);
  }
}

function buildCauseOfDeath(engine, src, hx, hy) {
  const p = engine.player, fs = engine.frame - p.lastStrikeFrame, fd = engine.frame - p.lastDashFrame;
  let timingNote = 'No Parry or Blink-Dash buffered before impact';
  if (fs >= 0 && fs <= 34) {
    const late = Math.max(1, fs - (PLAYER_CFG.parryWindowFrames + engine.mods.parryBonusFrames));
    timingNote = `Parry missed ${late}f (${Math.round((late / 60) * 1000)}ms) late`;
  } else if (p.dashPips === 0) timingNote = `Blink-Dash depleted (${Math.max(1, Math.ceil(p.dashRechargeTimer))}f to next pip)`;
  else if (fd <= 24) timingNote = `Dash invulnerability ended ${Math.max(1, fd - PLAYER_CFG.dashFrames)}f earlier`;

  let fixTip = 'Click/Space as shots enter your bell arc, or Blink-Dash [Shift] through beams.';
  if (src.includes('BEAM') || src.includes('TETHER')) fixTip = 'Blink-Dash [Shift / RMB] passes cleanly through furnace beams!';
  else if (src.includes('ANVIL')) fixTip = 'Parry incoming bolts into Anvil Crushers to crack their armor!';
  else if (src.includes('HOUND')) fixTip = 'Perfect-Parry Furnace Hound lunges to bowl them back into enemies!';
  else if (src.includes('MORTAR')) fixTip = 'Dash out of dashed blast rings or strike mortar shells mid-flight.';

  return { sourceName: src, wave: engine.wave, timingNote, fixTip, hx, hy, px: p.x, py: p.y, headline: `KILLED BY: ${src} · WAVE ${engine.wave}`, detail: `${timingNote} · FIX → ${fixTip}` };
}

export function hurtPlayer(engine, src, hx, hy) {
  const p = engine.player;
  if (p.invulnFrames > 0 || p.dashFrames > 0) return;
  if (p.amberWardReady) {
    p.amberWardReady = false; p.invulnFrames = 48;
    engine.rings.push({ x: p.x, y: p.y, r: 16, maxR: 120, color: '#f5ba38', life: 18, maxLife: 18 });
    spawnPopup(engine, p.x, p.y - 24, 'AMBER WARD SHATTERED!', '#ffd452', 1.1);
    engine.audio.playAnvil(1.0); return;
  }
  p.lives--; p.waveHitsTaken++; p.chain = 1; p.risk = Math.max(1.0, +(p.risk * 0.55).toFixed(2));
  p.invulnFrames = PLAYER_CFG.invulnHitFrames; engine.hitStop = 8; engine.screenShake = 14;
  spawnParticles(engine, p.x, p.y, 24, '#e6472e', 260, 5); engine.audio.playHurt();
  if (p.lives <= 0) engine.triggerGameOver(buildCauseOfDeath(engine, src, hx, hy));
  else spawnPopup(engine, p.x, p.y - 26, `HIT! ${p.lives} ♥ LEFT`, '#ff6a4d', 1.15);
}

export function updateCombat(engine, input) {
  const p = engine.player, m = engine.mods;
  if (p.invulnFrames > 0) p.invulnFrames--;
  if (p.strikeCooldown > 0) p.strikeCooldown--;
  if (p.strikeActive > 0) p.strikeActive--;
  if (p.parryWindow > 0) p.parryWindow--;
  if (p.strikeBuffer > 0) p.strikeBuffer--;
  if (p.dashBuffer > 0) p.dashBuffer--;

  if (p.dashPips < m.maxDashPips) {
    if (--p.dashRechargeTimer <= 0) { p.dashPips++; p.dashRechargeTimer = Math.round(PLAYER_CFG.dashCooldownFrames * m.dashCdScale); }
  } else p.dashRechargeTimer = Math.round(PLAYER_CFG.dashCooldownFrames * m.dashCdScale);

  if (p.chain > 1 && --p.chainTimer <= 0) { p.chain = Math.max(1, p.chain - 1); p.chainTimer = 42; }
  if (input.strikePressed) p.strikeBuffer = PLAYER_CFG.inputBufferFrames;
  if (input.dashPressed) p.dashBuffer = PLAYER_CFG.inputBufferFrames;
  if (input.superPressed) triggerTollSuper(engine);

  const mx = (input.right ? 1 : 0) - (input.left ? 1 : 0), my = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  if (p.dashBuffer > 0 && p.dashPips > 0 && p.dashFrames <= 0) { p.dashBuffer = 0; triggerDash(engine, mx, my); }
  if (p.strikeBuffer > 0 && p.strikeCooldown <= 0) { p.strikeBuffer = 0; triggerStrike(engine); }
  p.aimAngle = Math.atan2(input.mouseY - p.y, input.mouseX - p.x);

  if (p.dashFrames > 0) {
    p.dashFrames--; p.vx = p.dashVx; p.vy = p.dashVy;
    engine.afterimages.push({ x: p.x, y: p.y, angle: p.aimAngle, life: 12, maxLife: 12 });
  } else {
    const len = Math.hypot(mx, my);
    p.vx += ((len > 0 ? (mx / len) * PLAYER_CFG.speed : 0) - p.vx) * 0.36;
    p.vy += ((len > 0 ? (my / len) * PLAYER_CFG.speed : 0) - p.vy) * 0.36;
  }
  const cl = clampArena(p.x + p.vx / 60, p.y + p.vy / 60, PLAYER_CFG.radius + 6);
  p.x = cl.x; p.y = cl.y;
  p.scarf.unshift({ x: p.x, y: p.y }); if (p.scarf.length > 9) p.scarf.pop();

  const arcHalf = (PLAYER_CFG.strikeArc + m.strikeArcBonus) * 0.5;
  if (p.strikeActive > 0) {
    if (p.parryWindow > 0) {
      for (const b of engine.bullets) {
        if (b.friendly || !b.parryable) continue;
        const d = Math.hypot(b.x - p.x, b.y - p.y);
        if (d <= PLAYER_CFG.strikeRange + b.radius + 14 && (Math.abs(normAngle(Math.atan2(b.y - p.y, b.x - p.x) - p.strikeAngle)) <= arcHalf + 0.35 || d < 34)) {
          convertToResonanceBolt(engine, b, false);
        }
      }
    }
    for (const e of engine.enemies) {
      if (e.hp <= 0 || p.strikeHitIds.has(e.id)) continue;
      const d = Math.hypot(e.x - p.x, e.y - p.y);
      if (d <= PLAYER_CFG.strikeRange + e.radius && (Math.abs(normAngle(Math.atan2(e.y - p.y, e.x - p.x) - p.strikeAngle)) <= arcHalf + 0.18 || d < 32)) {
        p.strikeHitIds.add(e.id);
        if (e.type === 'furnace_hound' && e.state === 'lunge' && p.parryWindow > 0) {
          e.state = 'idle'; e.stunFrames = 55; e.bowled = true;
          e.vx = Math.cos(p.strikeAngle) * 560; e.vy = Math.sin(p.strikeAngle) * 560;
          p.parries++; p.chain = Math.min(PLAYER_CFG.maxChain, p.chain + 2);
          p.chainTimer = Math.round(PLAYER_CFG.chainDecayFrames * m.chainDecayScale);
          p.bellMeter = Math.min(100, p.bellMeter + 22 * m.bellGainMult); engine.hitStop = 10;
          spawnStarburst(engine, e.x, e.y, 90, '#ffd85c', 22);
          spawnPopup(engine, e.x, e.y - 26, 'HOUND PARRIED!', '#ffd85c', 1.25, 'BOWLED BACK!');
          engine.audio.playParry(p.chain); engine.damageEnemy(e, 34, true, 'HOUND PARRY');
        } else engine.damageEnemy(e, Math.round(28 * m.strikeDmgMult), false, 'BELL STRIKE');
      }
    }
    if (engine.boss && engine.boss.hp > 0 && !p.strikeHitIds.has(engine.boss.id) && Math.hypot(engine.boss.x - p.x, engine.boss.y - p.y) <= PLAYER_CFG.strikeRange + engine.boss.radius) {
      p.strikeHitIds.add(engine.boss.id); engine.damageBoss(Math.round(24 * m.strikeDmgMult), false);
    }
  }

  const grazeR = PLAYER_CFG.grazeRadius + m.grazeBonusPx;
  for (let i = engine.bullets.length - 1; i >= 0; i--) {
    const b = engine.bullets[i];
    b.x += b.vx / 60; b.y += b.vy / 60; b.life--;
    if (b.life <= 0 || b.x < ARENA.x - 40 || b.x > ARENA.right + 40 || b.y < ARENA.y - 40 || b.y > ARENA.bottom + 40) { engine.bullets.splice(i, 1); continue; }
    if (b.friendly) {
      let hit = false;
      for (const e of engine.enemies) {
        if (e.hp > 0 && Math.hypot(e.x - b.x, e.y - b.y) <= e.radius + b.radius) {
          engine.damageEnemy(e, b.dmg, true, 'RESONANCE BOLT');
          if (m.splitChime && !b.hasSplit) {
            b.hasSplit = true; const ba = Math.atan2(b.vy, b.vx);
            for (const sgn of [-0.32, 0.32]) engine.bullets.push({ ...b, id: nextEntityId(), vx: Math.cos(ba + sgn) * 520, vy: Math.sin(ba + sgn) * 520, pierce: 1, dmg: 44, radius: 9, hasSplit: true });
          }
          if (--b.pierce <= 0) { hit = true; break; }
        }
      }
      if (!hit && engine.boss && engine.boss.hp > 0 && Math.hypot(engine.boss.x - b.x, engine.boss.y - b.y) <= engine.boss.radius + b.radius) {
        engine.boss.crackedFrames = 150; engine.damageBoss(Math.round(b.dmg * 1.45), true); hit = true;
      }
      if (hit) engine.bullets.splice(i, 1);
    } else {
      const d = Math.hypot(b.x - p.x, b.y - p.y);
      if (d <= PLAYER_CFG.radius + b.radius - 3) { engine.bullets.splice(i, 1); hurtPlayer(engine, b.sourceName, b.x, b.y); continue; }
      if (!b.grazed && p.dashFrames <= 0 && d <= grazeR + b.radius) {
        b.grazed = true; p.grazes++;
        p.risk = Math.min(PLAYER_CFG.maxRisk, +(p.risk + 0.22 * m.grazeRiskScale).toFixed(2)); p.peakRisk = Math.max(p.peakRisk, p.risk);
        p.bellMeter = Math.min(100, p.bellMeter + 5.5 * m.bellGainMult);
        const pts = engine.addScore(180);
        engine.grazeArcs.push({ x1: p.x, y1: p.y, x2: b.x, y2: b.y, life: 12, maxLife: 12 });
        spawnPopup(engine, (p.x + b.x) * 0.5, (p.y + b.y) * 0.5 - 12, `GRAZE +${pts.toLocaleString()} · ×${p.risk.toFixed(1)}`, '#6be5ff', 0.92);
        engine.audio.playGraze(); if (p.grazes % 2 === 0) spawnIngot(engine, b.x, b.y, 350);
      }
    }
  }

  for (const e of engine.enemies) {
    if (e.hp > 0 && e.stunFrames <= 0 && Math.hypot(e.x - p.x, e.y - p.y) <= e.radius + PLAYER_CFG.radius - 3) {
      hurtPlayer(engine, e.state === 'lunge' ? 'FURNACE HOUND LUNGE' : `${e.name.toUpperCase()} IMPACT`, e.x, e.y);
    }
  }

  for (let i = engine.hazards.length - 1; i >= 0; i--) {
    const h = engine.hazards[i];
    if (--h.timer > 0) {
      if (h.kind === 'ember_pool' && engine.frame % 15 === 0) {
        for (const e of engine.enemies) if (Math.hypot(e.x - h.x, e.y - h.y) <= h.radius + e.radius) engine.damageEnemy(e, 10, false, 'MOLTEN TRAIL');
      }
      continue;
    }
    if (h.kind === 'mortar_ring') {
      engine.rings.push({ x: h.x, y: h.y, r: 10, maxR: h.radius, color: '#ff6a33', life: 15, maxLife: 15 });
      spawnParticles(engine, h.x, h.y, 12, '#ff9f43', 190, 4);
      if (Math.hypot(p.x - h.x, p.y - h.y) <= h.radius + PLAYER_CFG.radius - 6) hurtPlayer(engine, h.sourceName, h.x, h.y);
      for (let s = 0; s < 6; s++) fireEnemyBullet(engine, h.x, h.y, (s * Math.PI * 2) / 6, 175, { radius: 6, color: '#ff8a3d', sourceName: 'CINDER MORTAR SPARK' });
    }
    engine.hazards.splice(i, 1);
  }

  const byId = new Map(engine.enemies.map((e) => [e.id, e]));
  for (let i = engine.beams.length - 1; i >= 0; i--) {
    const bm = engine.beams[i], ea = byId.get(bm.aId), eb = byId.get(bm.bId);
    if (!ea || !eb || ea.hp <= 0 || eb.hp <= 0) { engine.beams.splice(i, 1); continue; }
    bm.x1 = ea.x; bm.y1 = ea.y; bm.x2 = eb.x; bm.y2 = eb.y;
    if (bm.telegraph > 0) bm.telegraph--;
    else {
      bm.active--;
      const { dist, cx, cy } = pointSegDist(p.x, p.y, bm.x1, bm.y1, bm.x2, bm.y2);
      if (dist <= PLAYER_CFG.radius + bm.width * 0.45) hurtPlayer(engine, bm.sourceName, cx, cy);
      else if (dist <= grazeR + bm.width * 0.5 && engine.frame % 14 === 0 && p.dashFrames <= 0) {
        p.risk = Math.min(PLAYER_CFG.maxRisk, +(p.risk + 0.12 * m.grazeRiskScale).toFixed(2)); p.peakRisk = Math.max(p.peakRisk, p.risk);
        engine.grazeArcs.push({ x1: p.x, y1: p.y, x2: cx, y2: cy, life: 10, maxLife: 10 });
      }
      if (bm.active <= 0) engine.beams.splice(i, 1);
    }
  }

  if (engine.boss && engine.boss.hp > 0 && engine.boss.beamState === 'active') {
    const b = engine.boss;
    for (let k = 0; k < b.beamCount; k++) {
      const ang = b.beamAngle + (k * Math.PI * 2) / b.beamCount;
      const { dist, cx, cy } = pointSegDist(p.x, p.y, b.x, b.y, b.x + Math.cos(ang) * 900, b.y + Math.sin(ang) * 900);
      if (dist <= PLAYER_CFG.radius + 9) hurtPlayer(engine, `${b.name} CROSS-BEAM`, cx, cy);
    }
  }

  for (let i = engine.ingots.length - 1; i >= 0; i--) {
    const g = engine.ingots[i]; g.life--; g.vx *= 0.9; g.vy *= 0.9;
    const dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy) || 1;
    if (d < 115 * m.magnetMult) { g.vx += (dx / d) * 32; g.vy += (dy / d) * 32; }
    g.x += g.vx / 60; g.y += g.vy / 60;
    if (d <= PLAYER_CFG.radius + 14) {
      const pts = engine.addScore(Math.round(g.value * m.ingotBonus));
      spawnPopup(engine, g.x, g.y - 12, `+${pts.toLocaleString()} GOLD`, '#ffd85c', 0.95);
      engine.audio.playIngot(); engine.ingots.splice(i, 1); continue;
    }
    if (g.life <= 0) engine.ingots.splice(i, 1);
  }
}
