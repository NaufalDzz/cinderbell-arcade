// 3 named multi-phase Foundry Bosses: SLAG WARDEN, THE CLAPPER COLOSSUS, CRUCIBLE SERAPH.
import { ARENA, DT } from './constants.js';
import { fireEnemyBullet } from './enemy-archetypes.js';
import { spawnMoltenLane } from './molten-slag-hazards.js';

export const BOSS_SPECS = {
  slag_warden: { id: 'slag_warden', wave: 3, name: 'SLAG WARDEN', hp: 820, radius: 52, score: 9500, phases: ['PHASE I · CAULDRON POUR', 'PHASE II · DUAL SPILLWAY', 'PHASE III · WHITE-HOT DELUGE'], weakTip: 'Parry Bronze Orbs to ring Bells & quench Slag Lanes (×2.5 DMG)' },
  clapper_colossus: { id: 'clapper_colossus', wave: 6, name: 'THE CLAPPER COLOSSUS', hp: 1260, radius: 62, score: 16500, phases: ['PHASE I · ANVIL TOLL', 'PHASE II · CRUCIBLE POUR', 'PHASE III · CATACLYSM CHIME'], weakTip: 'Parry Bronze Mega-Orbs to crack Bell Core (×2.5 DMG) · Dash beams' },
  crucible_seraph: { id: 'crucible_seraph', wave: 9, name: 'CRUCIBLE SERAPH', hp: 1680, radius: 64, score: 26000, phases: ['PHASE I · HALO VOLLEY', 'PHASE II · SIX-WING CRUCIBLE', 'PHASE III · GRAND MELTDOWN'], weakTip: 'Chain all 3 Bells on Parry to shatter Seraph Wings (×2.5 DMG)' },
};

export function createBoss(id, hpScale = 1) {
  const sp = BOSS_SPECS[id] || BOSS_SPECS.clapper_colossus, maxHp = Math.round(sp.hp * hpScale);
  return { id: sp.id, name: sp.name, x: ARENA.cx + 150, y: ARENA.y + 190, radius: sp.radius, hp: maxHp, maxHp, score: sp.score, phase: 1, phases: sp.phases, weakTip: sp.weakTip, angle: Math.PI * 0.75, timer: 0, attackCd: 60, pourCd: 150, intentTimer: 0, intentLabel: '', intentParryable: false, pendingAttack: null, aimLines: [], crackedFrames: 0, flash: 0 };
}

export function updateBoss(engine) {
  const b = engine.boss; if (!b || b.hp <= 0) return;
  b.timer++; if (b.flash > 0) b.flash--; if (b.crackedFrames > 0) b.crackedFrames--;
  const np = b.hp / b.maxHp <= 0.34 ? 3 : b.hp / b.maxHp <= 0.68 ? 2 : 1;
  if (np > b.phase) {
    b.phase = np; engine.screenShake = Math.max(engine.screenShake, 14);
    engine.spawnBanner(`${b.name} — ${b.phases[b.phase - 1]}`, '#ff7d38', 95, 'NEW MOLTEN LANE POURED!');
    spawnMoltenLane(engine, { orient: b.phase === 2 ? 'horizontal' : 'vertical', y: ARENA.cy - 28, x: ARENA.cx - 32, width: 68, telegraph: 36, life: 480 });
  }
  b.x += (ARENA.cx + Math.sin(b.timer * 0.015) * (ARENA.w * 0.24) - b.x) * 2.4 * DT;
  b.y += (ARENA.y + 165 + Math.cos(b.timer * 0.022) * 58 - b.y) * 2.4 * DT;
  b.angle = Math.atan2(engine.player.y - b.y, engine.player.x - b.x);

  if (b.intentTimer > 0) {
    if (--b.intentTimer === 0 && b.pendingAttack) { executeAttack(engine, b, b.pendingAttack); b.pendingAttack = null; b.aimLines = []; b.intentLabel = ''; }
    return;
  }
  const rate = engine.wager?.fireRateMult || 1;
  if (--b.pourCd <= 0) {
    b.pourCd = Math.round((b.phase >= 2 ? 240 : 320) / rate);
    b.intentTimer = 36; b.intentLabel = 'CRUCIBLE POUR'; b.intentParryable = false; b.pendingAttack = 'pour'; return;
  }
  if (--b.attackCd <= 0) {
    b.attackCd = Math.round((b.phase === 3 ? 64 : b.phase === 2 ? 78 : 94) / rate);
    const roll = b.timer % 3;
    if (roll === 0) {
      b.intentTimer = 34; b.intentLabel = 'CLAPPER ORB · PARRYABLE'; b.intentParryable = true; b.pendingAttack = 'parry_orb';
      b.aimLines = [{ x1: b.x, y1: b.y, x2: engine.player.x, y2: engine.player.y, urgency: 0.9, isBoss: true }];
    } else if (roll === 1) {
      b.intentTimer = 38; b.intentLabel = 'CROSS-BEAM SWEEP'; b.intentParryable = false; b.pendingAttack = 'cross_beam';
      b.aimLines = [-0.42, 0.42].map((off) => ({ x1: b.x, y1: b.y, x2: b.x + Math.cos(b.angle + off) * 520, y2: b.y + Math.sin(b.angle + off) * 520, urgency: 0.92, isBoss: true }));
    } else { b.intentTimer = 28; b.intentLabel = 'FOUNDRY CURTAIN'; b.intentParryable = true; b.pendingAttack = 'curtain'; }
  }
}

function executeAttack(engine, b, kind) {
  if (kind === 'pour') {
    spawnMoltenLane(engine, { orient: engine.moltenLanes.length % 2 === 0 ? 'horizontal' : 'vertical', y: Math.max(ARENA.y + 110, Math.min(ARENA.bottom - 140, engine.player.y - 32)), x: Math.max(ARENA.x + 150, Math.min(ARENA.right - 200, engine.player.x - 32)), width: 66, telegraph: 30, life: 440 });
    engine.audio.playAnvil(1);
  } else if (kind === 'parry_orb') {
    for (const off of [-0.28, 0, 0.28]) fireEnemyBullet(engine, b.x, b.y, b.angle + off, 270, { parryable: off === 0, r: off === 0 ? 14 : 8, source: `${b.name} ORB` });
  } else if (kind === 'cross_beam') {
    for (const off of [-0.42, 0.42]) engine.beams.push({ x1: b.x, y1: b.y, x2: b.x + Math.cos(b.angle + off) * 620, y2: b.y + Math.sin(b.angle + off) * 620, telegraph: 16, life: 48, width: 18, source: 'CLAPPER LANCE', grazeCd: 0 });
  } else {
    const n = 8 + b.phase * 3;
    for (let i = 0; i < n; i++) fireEnemyBullet(engine, b.x, b.y, b.angle + (i / n) * Math.PI * 2, 210 + b.phase * 18, { parryable: i % 4 === 0, r: i % 4 === 0 ? 11 : 7, source: `${b.name} CURTAIN` });
  }
}
