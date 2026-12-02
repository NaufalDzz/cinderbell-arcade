// Player Bellwarden movement, Blink-Dash, Bell Strike arc, Perfect Parry reflection, Toll Super, damage tracking.
import { ARENA, DT, PLAYER_CFG } from './constants.js';
import { triggerBellHarmonicChain } from './bell-resonance-waves.js';
import { updateGrazeAndIngots } from './graze-overdrive-heat.js';
import { updateBulletsAndBeams } from './projectile-collision-solver.js';

export function hurtPlayer(e, src, tip) {
  const p = e.player;
  if (p.invulnFrames > 0 || p.dashFrames > 0 || e.state !== 'playing') return;
  if (p.amberWardReady) { p.amberWardReady = false; p.invulnFrames = 55; e.spawnStarburst(p.x, p.y, 70, '#8db4ff', 14); e.spawnPopup(p.x, p.y - 28, 'AMBER WARD BLOCKED!', '#9bc0ff', 1.05); e.audio.playAnvil(1.1); return; }
  p.lives--; p.waveHitsTaken++; p.invulnFrames = PLAYER_CFG.invulnHitFrames;
  p.heat = Math.max(1, +(p.heat * 0.55).toFixed(2)); p.chain = Math.max(1, Math.floor(p.chain * 0.5));
  e.screenShake = Math.max(e.screenShake, 12); e.hitStop = Math.max(e.hitStop, 6);
  e.spawnStarburst(p.x, p.y, 82, '#ff4d4d', 16); e.spawnParticles(p.x, p.y, 18, '#ff6a3d', 240, 4.5); e.audio.playHurt();
  if (p.lives <= 0) {
    const fl = Math.max(1, Math.min(9, e.frame - p.lastStrikeFrame)), timing = fl <= 8 ? `MISSED PARRY BY ${Math.round(fl * 16.67)}ms` : 'NO PARRY INPUT';
    e.triggerGameOver({ source: src, timing, detail: `${timing} · ${tip}`, x: p.x, y: p.y, wave: e.wave });
  }
}

export function updateCombat(e, inp) {
  const p = e.player; p.aimAngle = Math.atan2(inp.mouseY - p.y, inp.mouseX - p.x);
  if (p.invulnFrames > 0) p.invulnFrames--; if (p.strikeCooldown > 0) p.strikeCooldown--;
  if (p.strikeActive > 0) p.strikeActive--; if (p.parryWindow > 0) p.parryWindow--;
  if (p.dashPips < e.mods.maxDashPips && --p.dashRechargeTimer <= 0) { p.dashPips++; p.dashRechargeTimer = Math.round(PLAYER_CFG.dashCooldownFrames * e.mods.dashCdScale); }
  p.strikeBuffer = inp.strikePressed ? PLAYER_CFG.inputBufferFrames : Math.max(0, p.strikeBuffer - 1);
  p.dashBuffer = inp.dashPressed ? PLAYER_CFG.inputBufferFrames : Math.max(0, p.dashBuffer - 1);

  if (p.tollingTicks > 0) { p.tollingTicks--; p.tollingActive = p.tollingTicks > 0; }
  if (inp.superPressed && p.bellMeter >= 100) {
    p.bellMeter = 0; p.tollsUsed++; p.tollingTicks = 28; p.tollingActive = true; e.hitStop = 10; e.screenShake = 16;
    e.rings.push({ x: p.x, y: p.y, r: 30, maxR: 420, color: '#ffe57a', life: 24, maxLife: 24, harmonic: true, toll: true });
    triggerBellHarmonicChain(e, p.x, p.y, 'toll'); e.audio.playTollSuper(); e.spawnBanner('THE GREAT BELL TOLLS!', '#ffd86b', 72, 'ALL 3 BELLS RESONATE · SLAG QUENCHED');
  }
  if (p.dashBuffer > 0 && p.dashPips > 0 && p.dashFrames === 0) {
    p.dashBuffer = 0; p.dashPips--; p.dashFrames = PLAYER_CFG.dashFrames; p.lastDashFrame = e.frame;
    let dx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), dy = (inp.down ? 1 : 0) - (inp.up ? 1 : 0), len = Math.hypot(dx, dy);
    if (len > 0) { dx /= len; dy /= len; } else { dx = Math.cos(p.aimAngle); dy = Math.sin(p.aimAngle); }
    const spd = PLAYER_CFG.dashDist / (PLAYER_CFG.dashFrames * DT); p.dashVx = dx * spd; p.dashVy = dy * spd; e.audio.playDash();
  }
  if (p.strikeBuffer > 0 && p.strikeCooldown === 0) {
    p.strikeBuffer = 0; p.strikeActive = PLAYER_CFG.strikeActiveFrames; p.parryWindow = PLAYER_CFG.parryWindowFrames + e.mods.parryBonusFrames;
    p.strikeCooldown = Math.round(PLAYER_CFG.strikeCooldownFrames * e.mods.strikeCdScale);
    p.strikeAngle = p.aimAngle; p.swingDir *= -1; p.strikeCount++; p.lastStrikeFrame = e.frame; p.strikeHitIds.clear(); e.audio.playStrike();
    if (e.mods.aftershockGong && p.strikeCount % 3 === 0) { e.rings.push({ x: p.x, y: p.y, r: 16, maxR: 155, color: '#ff8a3d', life: 18, maxLife: 18 }); for (const en of e.enemies) if (Math.hypot(en.x - p.x, en.y - p.y) <= 155) e.damageEnemy(en, 26, false); }
  }
  if (p.dashFrames > 0) { p.x += p.dashVx * DT; p.y += p.dashVy * DT; p.dashFrames--; e.afterimages.push({ x: p.x, y: p.y, angle: p.aimAngle, life: 12, maxLife: 12 }); }
  else { let mx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0), my = (inp.down ? 1 : 0) - (inp.up ? 1 : 0), l = Math.hypot(mx, my); if (l > 0) { mx /= l; my /= l; } p.x += mx * PLAYER_CFG.speed * DT; p.y += my * PLAYER_CFG.speed * DT; }
  p.x = Math.max(ARENA.x + 22, Math.min(ARENA.right - 22, p.x)); p.y = Math.max(ARENA.y + 22, Math.min(ARENA.bottom - 22, p.y));
  p.scarf[0].x = p.x; p.scarf[0].y = p.y;
  for (let i = 1; i < p.scarf.length; i++) { p.scarf[i].x += (p.scarf[i - 1].x - p.scarf[i].x) * 0.42; p.scarf[i].y += (p.scarf[i - 1].y - p.scarf[i].y) * 0.42; }
  if (p.strikeActive > 0) resolveStrike(e);
  updateBulletsAndBeams(e, hurtPlayer); updateGrazeAndIngots(e);
}

function resolveStrike(e) {
  const p = e.player, ha = (PLAYER_CFG.strikeArc + e.mods.strikeArcBonus) * 0.5;
  const inArc = (tx, ty, pad = 0) => { const d = Math.hypot(tx - p.x, ty - p.y); if (d > PLAYER_CFG.strikeRange + pad) return false; const a = Math.atan2(ty - p.y, tx - p.x) - p.strikeAngle; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) <= ha || d < 32; };
  for (const en of e.enemies) if (!p.strikeHitIds.has(en.id) && inArc(en.x, en.y, en.radius)) { p.strikeHitIds.add(en.id); e.damageEnemy(en, Math.round(32 * e.mods.strikeDmgMult), false); }
  if (e.boss && !p.strikeHitIds.has('boss') && inArc(e.boss.x, e.boss.y, e.boss.radius)) { p.strikeHitIds.add('boss'); e.damageBoss(Math.round(28 * e.mods.strikeDmgMult), false); }
  for (const b of e.bells) if (b.cooldown === 0 && !p.strikeHitIds.has(b.id) && inArc(b.x, b.y, b.radius + 12)) { p.strikeHitIds.add(b.id); triggerBellHarmonicChain(e, b.x, b.y, 'bell'); }
  if (p.parryWindow <= 0) return;
  let n = 0;
  for (const b of e.bullets) {
    if (!b.fromEnemy || !b.parryable || !inArc(b.x, b.y, b.r + 22)) continue;
    n++; b.fromEnemy = false; b.parried = true; b.pierce = 3;
    const spd = Math.max(580, Math.hypot(b.vx, b.vy) * 2.5 * e.mods.boltSpeedMult);
    b.vx = Math.cos(p.aimAngle) * spd; b.vy = Math.sin(p.aimAngle) * spd; b.r = Math.max(b.r + 2, 10); b.life = 130;
    if (e.mods.splitChime) for (const off of [-0.14, 0.14]) e.bullets.push({ ...b, vx: Math.cos(p.aimAngle + off) * spd * 0.96, vy: Math.sin(p.aimAngle + off) * spd * 0.96, pierce: 2, life: 110 });
  }
  if (n > 0) {
    p.parries += n; p.parryAttempts = (p.parryAttempts || 0) + 1; p.chain = Math.min(PLAYER_CFG.maxChain, p.chain + n * 2);
    p.chainTimer = Math.round(PLAYER_CFG.chainDecayFrames * e.mods.chainDecayScale);
    p.heat = Math.min(PLAYER_CFG.maxHeat, +(p.heat + 0.55 * n).toFixed(2));
    p.bellMeter = Math.min(100, p.bellMeter + 16 * n * e.mods.bellGainMult);
    e.hitStop = Math.max(e.hitStop, 7); e.screenShake = Math.max(e.screenShake, 10);
    const pts = e.addScore(1800 * n), ox = p.x + Math.cos(p.strikeAngle) * 40, oy = p.y + Math.sin(p.strikeAngle) * 40;
    e.spawnStarburst(ox, oy, 108, '#ffe27a', 18); e.spawnPopup(p.x, p.y - 44, `PERFECT PARRY +${pts.toLocaleString()}`, '#ffd86b', 1.2, `×${p.heat.toFixed(1)} HEAT · BOLT ×2.5`);
    e.audio.playParry(p.chain); triggerBellHarmonicChain(e, ox, oy, 'parry');
  }
}
