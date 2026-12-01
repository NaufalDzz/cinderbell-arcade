// 8 ink-outlined enemy archetypes + 3 articulated multi-phase bosses + crisp telegraphs.

import { ARENA, BOSS_SPECS, ENEMY_SPECS, WAVES } from './constants.js';

let _nextEntityId = 1;
export function resetEntityIds() { _nextEntityId = 1; }
export function nextEntityId() { return _nextEntityId++; }

export function clampArena(x, y, pad = 26) {
  return { x: Math.max(ARENA.x + pad, Math.min(ARENA.right - pad, x)), y: Math.max(ARENA.y + pad, Math.min(ARENA.bottom - pad, y)) };
}

export function spawnEdgePoint(rng, pad = 34) {
  const s = Math.floor(rng() * 4);
  if (s === 0) return { x: ARENA.x + pad + rng() * (ARENA.w - pad * 2), y: ARENA.y + pad };
  if (s === 1) return { x: ARENA.x + pad + rng() * (ARENA.w - pad * 2), y: ARENA.bottom - pad };
  if (s === 2) return { x: ARENA.x + pad, y: ARENA.y + pad + rng() * (ARENA.h - pad * 2) };
  return { x: ARENA.right - pad, y: ARENA.y + pad + rng() * (ARENA.h - pad * 2) };
}

export function createEnemy(type, x, y, waveScale = 1.0, extra = {}) {
  const sp = ENEMY_SPECS[type], hp = Math.round(sp.hp * waveScale);
  return {
    id: nextEntityId(), type, name: sp.name, x, y, vx: 0, vy: 0, angle: 0, spin: 0,
    radius: sp.radius, hp, maxHp: hp, speed: sp.speed, score: sp.score,
    armored: !!sp.armored, armorCracked: false, flash: 0, stunFrames: 0,
    fireTimer: 55 + Math.floor(Math.abs((x * 13 + y * 7) % 65)),
    state: 'idle', stateTimer: 0, lungeAngle: 0, partnerId: extra.partnerId || null, isShard: !!extra.isShard, ...extra,
  };
}

export function createBoss(bossId, waveNum) {
  const sp = BOSS_SPECS[bossId] || BOSS_SPECS.iron_kilnmaster;
  const hp = Math.round(sp.hp * (waveNum > 10 ? 1 + (waveNum - 10) * 0.22 : 1.0));
  return {
    id: nextEntityId(), bossId: sp.id, name: sp.name, x: ARENA.cx, y: ARENA.y + 155, vx: 0, vy: 0,
    angle: Math.PI * 0.5, armSwing: 0, coreRot: 0, radius: sp.radius, hp, maxHp: hp, phase: 1,
    score: sp.score, phases: sp.phases, weakTip: sp.weakTip, flash: 0, crackedFrames: 0,
    attackTimer: 72, attackIdx: 0, beamAngle: 0.42, beamSpin: 0.008, beamState: 'none', beamTimer: 0, beamCount: 4,
    clappers: [0, 1, 2, 3].map((i) => ({ angle: (i * Math.PI) / 2, dist: 92 })),
  };
}

export function spawnWaveEntities(engine, waveNum) {
  const def = WAVES[(waveNum - 1) % WAVES.length], cyc = Math.floor((waveNum - 1) / WAVES.length);
  const hpScale = 1 + (waveNum - 1) * 0.08 + cyc * 0.35, dens = engine.wager?.densityMult || 1.0;
  engine.enemies = []; engine.boss = def.boss ? createBoss(def.boss, waveNum) : null;
  engine.beams = []; engine.hazards = [];
  engine.waveTitle = cyc > 0 ? `${def.title} · Overdrive +${cyc}` : def.title;

  for (const g of def.spawns) {
    const count = Math.max(1, Math.round(g.count * (cyc > 0 ? 1.25 : 1) * (dens > 1.2 ? 1.15 : 1)));
    if (g.type === 'bellows_twin') {
      const pairs = Math.max(1, Math.round(count / 2));
      for (let p = 0; p < pairs; p++) {
        const a = spawnEdgePoint(engine.rng, 60);
        const b = clampArena(a.x + (a.x < ARENA.cx ? 190 : -190), a.y + (engine.rng() - 0.5) * 140, 50);
        const e1 = createEnemy('bellows_twin', a.x, a.y, hpScale);
        const e2 = createEnemy('bellows_twin', b.x, b.y, hpScale, { partnerId: e1.id });
        e1.partnerId = e2.id; e1.fireTimer = e2.fireTimer = 85 + p * 35;
        engine.enemies.push(e1, e2);
      }
      continue;
    }
    for (let i = 0; i < count; i++) {
      const pt = spawnEdgePoint(engine.rng, 40), e = createEnemy(g.type, pt.x, pt.y, hpScale);
      e.fireTimer = 45 + Math.floor(engine.rng() * 75);
      engine.enemies.push(e);
    }
  }
  engine.waveTotalFoes = engine.enemies.length + (engine.boss ? 1 : 0);
}

export function fireEnemyBullet(engine, x, y, angle, speed, opts = {}) {
  const d = engine.wager?.densityMult || 1.0, spd = speed * (d > 1 ? 1 + (d - 1) * 0.45 : 1);
  engine.bullets.push({
    id: nextEntityId(), x, y, vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd,
    radius: opts.radius || 8, friendly: false, parryable: opts.parryable !== false,
    color: opts.color || '#ff6d3b', core: opts.core || '#fff3c4', kind: opts.kind || 'ember',
    sourceName: opts.sourceName || 'FOUNDRY SHOT', life: opts.life || 340, grazed: false, pierce: 0, dmg: opts.dmg || 1,
  });
}

export function updateEnemies(engine) {
  const p = engine.player, dens = engine.wager?.densityMult || 1.0, tick = dens > 1 ? 1.16 : 1.0;
  const byId = new Map(engine.enemies.map((e) => [e.id, e]));

  for (const e of engine.enemies) {
    if (e.flash > 0) e.flash--;
    if (e.stunFrames > 0) {
      e.stunFrames--; e.x += e.vx / 60; e.y += e.vy / 60; e.vx *= 0.92; e.vy *= 0.92;
      const cl = clampArena(e.x, e.y, e.radius + 6); e.x = cl.x; e.y = cl.y;
      if (e.bowled && Math.hypot(e.vx, e.vy) > 120) {
        for (const o of engine.enemies) {
          if (o.id !== e.id && o.hp > 0 && Math.hypot(o.x - e.x, o.y - e.y) < e.radius + o.radius) {
            engine.damageEnemy(o, 65, true, 'BOWLED HOUND'); e.bowled = false; break;
          }
        }
      }
      continue;
    }

    const dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy) || 1, toP = Math.atan2(dy, dx);
    e.angle = toP; e.spin += 0.045;

    if (e.type === 'slag_beetle') {
      const w = dist > 110 ? e.speed : e.speed * 0.4;
      e.vx += ((dx / dist) * w - e.vx) * 0.12; e.vy += ((dy / dist) * w - e.vy) * 0.12;
      if ((e.fireTimer -= tick) <= 0 && dist < 440) { fireEnemyBullet(engine, e.x, e.y, toP, 225, { color: '#f0822b', sourceName: 'SLAG BEETLE DART' }); e.fireTimer = 110; }
    } else if (e.type === 'quench_wisp') {
      const perp = toP + Math.PI * 0.5, sway = Math.sin(engine.frame * 0.06 + e.id) * 85, app = dist > 180 ? 0.72 : -0.25;
      e.vx = (dx / dist) * e.speed * app + Math.cos(perp) * sway; e.vy = (dy / dist) * e.speed * app + Math.sin(perp) * sway;
      if ((e.fireTimer -= tick) <= 0) { fireEnemyBullet(engine, e.x, e.y, toP, 245, { radius: 7, color: '#52b8ff', core: '#fff', kind: 'needle', sourceName: 'QUENCH WISP NEEDLE' }); e.fireTimer = 96; }
    } else if (e.type === 'cinder_mortar') {
      const dir = dist > 270 ? 1 : dist < 170 ? -0.8 : 0;
      e.vx = (dx / dist) * e.speed * dir; e.vy = (dy / dist) * e.speed * dir;
      if ((e.fireTimer -= tick) <= 0) {
        const cl = clampArena(p.x + p.vx * 0.35, p.y + p.vy * 0.35, 48);
        engine.hazards.push({ id: nextEntityId(), kind: 'mortar_ring', x: cl.x, y: cl.y, fromX: e.x, fromY: e.y, radius: 62, timer: 68, maxTimer: 68, sourceName: 'CINDER MORTAR BLAST' });
        e.fireTimer = 148;
      }
    } else if (e.type === 'spindle_turret') {
      const dr = dist > 240 ? 1 : 0.2; e.vx = (dx / dist) * e.speed * dr; e.vy = (dy / dist) * e.speed * dr;
      if ((e.fireTimer -= tick) <= 0) {
        const spk = dens > 1.2 ? 6 : 4;
        for (let s = 0; s < spk; s++) fireEnemyBullet(engine, e.x, e.y, e.spin + (s * Math.PI * 2) / spk, 195, { radius: 8, color: '#e6a230', core: '#fff7d6', kind: 'spoke', sourceName: 'SPINDLE TURRET SPOKE' });
        e.fireTimer = 88;
      }
    } else if (e.type === 'anvil_crusher') {
      e.vx = (dx / dist) * e.speed; e.vy = (dy / dist) * e.speed;
      if ((e.fireTimer -= tick) <= 0) {
        for (let k = -1; k <= 1; k++) fireEnemyBullet(engine, e.x, e.y, toP + k * 0.24, 215, { radius: 9, color: '#f0b840', core: '#fff', kind: 'heavy', sourceName: 'ANVIL CRUSHER SLUG' });
        e.fireTimer = 128;
      }
    } else if (e.type === 'bellows_twin') {
      const pt = e.partnerId ? byId.get(e.partnerId) : null;
      const oa = engine.frame * 0.012 + (e.id % 2 ? Math.PI : 0);
      e.vx = (ARENA.cx + Math.cos(oa) * 230 - e.x) * 0.85; e.vy = (ARENA.cy + Math.sin(oa) * 165 - e.y) * 0.85;
      if (pt && pt.hp > 0 && e.id < pt.id && (e.fireTimer -= tick) <= 0) {
        engine.beams.push({ id: nextEntityId(), kind: 'tether', x1: e.x, y1: e.y, x2: pt.x, y2: pt.y, aId: e.id, bId: pt.id, width: 14, telegraph: 48, active: 62, sourceName: 'BELLOWS TWIN TETHER BEAM' });
        e.fireTimer = 175;
      } else if ((!pt || pt.hp <= 0) && (e.fireTimer -= tick) <= 0) {
        fireEnemyBullet(engine, e.x, e.y, toP, 235, { color: '#e04838', sourceName: 'BELLOWS EMBER' }); e.fireTimer = 86;
      }
    } else if (e.type === 'crucible_splitter') {
      e.vx = (dx / dist) * e.speed; e.vy = (dy / dist) * e.speed;
      if ((e.fireTimer -= tick) <= 0) {
        for (let k = -1; k <= 1; k++) fireEnemyBullet(engine, e.x, e.y, toP + k * 0.35, 190, { color: '#eb752d', sourceName: 'CRUCIBLE POT SLAG' });
        e.fireTimer = 115;
      }
    } else if (e.type === 'furnace_hound') {
      if (e.state === 'telegraph') {
        e.vx *= 0.78; e.vy *= 0.78;
        if (--e.stateTimer <= 0) { e.state = 'lunge'; e.stateTimer = 26; e.vx = Math.cos(e.lungeAngle) * 510; e.vy = Math.sin(e.lungeAngle) * 510; }
      } else if (e.state === 'lunge') {
        if (--e.stateTimer <= 0) { e.state = 'idle'; e.fireTimer = 95; }
      } else {
        e.vx = (dx / dist) * e.speed; e.vy = (dy / dist) * e.speed;
        if ((e.fireTimer -= tick) <= 0 && dist < 390) { e.state = 'telegraph'; e.stateTimer = 39; e.lungeAngle = toP; }
      }
    }

    const cl = clampArena(e.x + e.vx / 60, e.y + e.vy / 60, e.radius + 4);
    e.x = cl.x; e.y = cl.y;
  }

  for (let i = 0; i < engine.enemies.length; i++) {
    for (let j = i + 1; j < engine.enemies.length; j++) {
      const a = engine.enemies[i], b = engine.enemies[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.1, m = a.radius + b.radius + 6;
      if (d < m) { const push = (m - d) * 0.22; a.x -= (dx / d) * push; a.y -= (dy / d) * push; b.x += (dx / d) * push; b.y += (dy / d) * push; }
    }
  }
}

export function updateBoss(engine) {
  const b = engine.boss;
  if (!b || b.hp <= 0) return;
  const p = engine.player;
  if (b.flash > 0) b.flash--;
  if (b.crackedFrames > 0) b.crackedFrames--;

  const np = b.hp / b.maxHp <= 0.333 ? 3 : b.hp / b.maxHp <= 0.666 ? 2 : 1;
  if (np > b.phase) {
    b.phase = np; b.beamState = 'none';
    engine.spawnBanner(`${b.name} · PHASE ${b.phase}/3!`, '#ffd452', 110);
    engine.screenShake = Math.max(engine.screenShake, 12); engine.audio.playBell(210, 0.9, 0.5);
  }

  const t = engine.frame * 0.016;
  b.x += (ARENA.cx + Math.sin(t) * (b.phase === 3 ? 210 : 165) - b.x) * 0.035;
  b.y += (ARENA.y + 165 + Math.cos(t * 1.4) * 58 - b.y) * 0.035;
  b.armSwing = Math.sin(engine.frame * 0.075) * 0.28; b.coreRot += 0.025 + b.phase * 0.012;
  for (const cl of b.clappers) cl.angle += 0.022 * b.phase;

  if (b.beamState === 'telegraph') {
    b.beamAngle += b.beamSpin * 0.3;
    if (--b.beamTimer <= 0) { b.beamState = 'active'; b.beamTimer = 105; engine.screenShake = Math.max(engine.screenShake, 7); }
  } else if (b.beamState === 'active') {
    b.beamAngle += b.beamSpin * (b.phase === 3 ? 1.35 : 1.0);
    if (--b.beamTimer <= 0) b.beamState = 'none';
  }

  const toP = Math.atan2(p.y - b.y, p.x - b.x);
  if ((b.attackTimer -= b.phase === 3 ? 1.32 : b.phase === 2 ? 1.15 : 1.0) <= 0) {
    const pat = (++b.attackIdx) % 3;
    if (pat === 1) {
      const sp = b.phase === 3 ? 7 : 5;
      for (let i = 0; i < sp; i++) {
        const core = i === Math.floor(sp / 2);
        fireEnemyBullet(engine, b.x, b.y + 20, toP + (i - (sp - 1) / 2) * 0.22, core ? 230 : 205, {
          radius: core ? 12 : 8, color: core ? '#ffd452' : '#e6552e', core: '#fff', kind: core ? 'boss_core' : 'ember', sourceName: `${b.name} CORE ORB`,
        });
      }
      b.attackTimer = 76;
    } else if (pat === 2 && b.phase >= 2 && b.beamState === 'none') {
      b.beamState = 'telegraph'; b.beamTimer = 54; b.beamCount = b.bossId === 'twin_colossus' ? 2 : 4;
      b.beamAngle = toP + Math.PI / b.beamCount; b.beamSpin = (b.attackIdx % 2 === 0 ? 1 : -1) * 0.0085; b.attackTimer = 128;
    } else {
      const spk = b.phase === 3 ? 12 : 8;
      for (let s = 0; s < spk; s++) fireEnemyBullet(engine, b.x, b.y, b.coreRot + (s * Math.PI * 2) / spk, 185, {
        radius: 8, color: b.bossId === 'great_crucible' ? '#ffd24d' : '#e8702c', core: '#fff8db', kind: 'spoke', sourceName: `${b.name} RING VOLLEY`,
      });
      b.attackTimer = 84;
    }
  }
}
