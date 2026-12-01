// Deterministic staged live-engine states for ?shot=cover|action|wager|gameover&seed=1.

import { ARENA } from './constants.js';
import { computeRelicMods, generateWagerChoices } from './relics.js';
import { createBoss, createEnemy, fireEnemyBullet, nextEntityId } from './enemies.js';
import { pointSegDist, spawnIngot, spawnParticles, spawnPopup, spawnStarburst } from './combat.js';

export function stageShot(engine, shotName, seed = 1) {
  engine.resetRun(seed, 'playing');
  const p = engine.player;

  if (shotName === 'cover') {
    // 1-cover.jpg: Hero unburied at lower-left, starburst at hammer clash, Resonance Bolt slamming Boss Core!
    engine.wave = 6; engine.waveTitle = 'Kilnmaster Sanctum'; engine.score = 482650; engine.frame = 342;
    engine.heldRelics = ['split_chime', 'echo_parry', 'brass_focus', 'quicksilver_dash', 'aftershock_gong', 'amber_ward'];
    engine.mods = computeRelicMods(engine.heldRelics);
    engine.wager = { id: 'stoke', name: 'STOKE THE KILN', mult: 2.5, densityMult: 1.25, cursedOneHp: false };

    p.x = ARENA.cx - 224; p.y = ARENA.bottom - 146;
    p.aimAngle = -0.52; p.strikeAngle = -0.52; p.strikeActive = 9; p.parryWindow = 9;
    p.lives = 3; p.credits = 3; p.chain = 24; p.risk = 6.4; p.peakRisk = 6.4;
    p.bellMeter = 100; p.dashPips = 3; p.parries = 24; p.grazes = 38; p.tollsUsed = 2; p.amberWardReady = true;
    p.scarf = Array.from({ length: 9 }, (_, i) => ({ x: p.x - i * 9, y: p.y + i * 4.2 + Math.sin(i * 0.7) * 4 }));

    const boss = createBoss('iron_kilnmaster', 6);
    boss.x = ARENA.cx + 188; boss.y = ARENA.y + 296;
    boss.hp = Math.round(boss.maxHp * 0.56); boss.phase = 2; boss.crackedFrames = 120;
    // Rotate telegraph rail cleanly BELOW the top-left headline so text sits in clean negative space!
    boss.beamState = 'telegraph'; boss.beamTimer = 26; boss.beamCount = 4; boss.beamAngle = 0.14; boss.coreRot = 0.9;
    engine.boss = boss;

    const e1 = createEnemy('spindle_turret', ARENA.x + 104, ARENA.y + 235, 1.3);
    const e2 = createEnemy('spindle_turret', ARENA.right - 92, ARENA.y + 146, 1.3);
    const e3 = createEnemy('anvil_crusher', ARENA.right - 122, ARENA.bottom - 112, 1.3);
    const e4 = createEnemy('slag_beetle', ARENA.x + 115, ARENA.bottom - 88, 1.2);
    engine.enemies = [e1, e2, e3, e4]; engine.waveTotalFoes = 7;

    // Primary hammer clash starburst + secondary impact on Boss lower-left shoulder rim (eyes & core 100% clear!)
    const parX = p.x + 76, parY = p.y - 44;
    const hitX = boss.x - 66, hitY = boss.y + 32;
    const toBoss = Math.atan2(hitY - parY, hitX - parX);

    engine.bullets.push(
      { id: nextEntityId(), x: hitX - Math.cos(toBoss) * 14, y: hitY - Math.sin(toBoss) * 14, vx: Math.cos(toBoss) * 720, vy: Math.sin(toBoss) * 720, radius: 13, friendly: true, kind: 'resonance_bolt', color: '#fffdf2', core: '#ffd54f', pierce: 3, life: 140, dmg: 80 },
      { id: nextEntityId(), x: parX + Math.cos(toBoss - 0.16) * 145, y: parY + Math.sin(toBoss - 0.16) * 145, vx: Math.cos(toBoss - 0.16) * 650, vy: Math.sin(toBoss - 0.16) * 650, radius: 11, friendly: true, kind: 'resonance_bolt', color: '#fffdf2', core: '#ffd54f', pierce: 2, life: 140, dmg: 55 },
      { id: nextEntityId(), x: parX + Math.cos(toBoss + 0.18) * 115, y: parY + Math.sin(toBoss + 0.18) * 115, vx: Math.cos(toBoss + 0.18) * 620, vy: Math.sin(toBoss + 0.18) * 620, radius: 10, friendly: true, kind: 'resonance_bolt', color: '#fffdf2', core: '#ffd54f', pierce: 2, life: 140, dmg: 48 },
    );

    for (let s = 0; s < 8; s++) {
      const ang = 0.25 + (s * Math.PI * 2) / 8;
      fireEnemyBullet(engine, boss.x + Math.cos(ang) * 124, boss.y + Math.sin(ang) * 124, ang, 185, {
        radius: s % 2 === 0 ? 10 : 8, color: s % 2 === 0 ? '#ffd452' : '#e6552e', core: '#ffffff',
      });
    }
    for (let s = 0; s < 4; s++) {
      const ang = 0.4 + (s * Math.PI) / 2;
      fireEnemyBullet(engine, e1.x + Math.cos(ang) * 62, e1.y + Math.sin(ang) * 62, ang, 190, { color: '#e6a230' });
    }

    spawnStarburst(engine, parX, parY, 72, '#ffd85c', 22);
    spawnStarburst(engine, hitX, hitY, 44, '#ff9f43', 18);
    spawnParticles(engine, parX, parY, 18, '#ffe073', 240, 4.5);
    spawnParticles(engine, hitX, hitY, 18, '#ffae42', 240, 4.5);
    engine.rings.push(
      { x: parX, y: parY, r: 84, maxR: 142, color: '#ffd95e', life: 12, maxLife: 20, thick: 5 },
      { x: hitX, y: hitY, r: 44, maxR: 92, color: '#ff7b33', life: 10, maxLife: 16, thick: 4 },
    );
    spawnIngot(engine, ARENA.cx + 18, ARENA.bottom - 102, 600);
    spawnIngot(engine, ARENA.cx - 46, ARENA.bottom - 86, 600);
    engine.grazeArcs.push({ x1: p.x, y1: p.y, x2: p.x - 46, y2: p.y - 34, life: 10, maxLife: 12 });

    spawnPopup(engine, parX + 12, parY + 76, 'REFLECT! +24,960', '#ffd85c', 1.15, '×6.4 RISK · BOLT ×2.5');
    spawnPopup(engine, boss.x - 24, boss.y + 116, '-180 ARMOR CRACKED!', '#ffae42', 1.15, 'BOSS CORE EXPOSED');
    engine.banner = {
      text: '24 CHAIN · PERFECT PARRY!',
      sub: 'RESONANCE BOLT ×2.5 · KILNMASTER CRACKED!',
      color: '#ffd85c', x: ARENA.cx - 122, y: 180, life: 80, maxLife: 80,
    };
    return;
  }

  if (shotName === 'action') {
    // 2-escalation.jpg: Wave 4 geometric escalation — crisp graze arcs & non-overlapping labels!
    engine.wave = 4; engine.waveTitle = 'Geometric Crucible'; engine.score = 186420; engine.frame = 210;
    engine.heldRelics = ['brass_focus', 'quicksilver_dash', 'split_chime'];
    engine.mods = computeRelicMods(engine.heldRelics);
    engine.wager = { id: 'stoke', name: 'STOKE THE KILN', mult: 2.5, densityMult: 1.25, cursedOneHp: false };

    p.x = ARENA.cx - 26; p.y = ARENA.cy - 22;
    p.aimAngle = -0.35; p.lives = 3; p.credits = 3; p.chain = 11; p.risk = 4.5; p.peakRisk = 4.5;
    p.bellMeter = 76; p.dashPips = 2; p.parries = 14; p.grazes = 29;
    p.scarf = Array.from({ length: 9 }, (_, i) => ({ x: p.x - i * 8.5, y: p.y + i * 2 }));

    const sp1 = createEnemy('spindle_turret', ARENA.x + 165, ARENA.y + 138, 1.15);
    const sp2 = createEnemy('spindle_turret', ARENA.right - 165, ARENA.y + 145, 1.15);
    const sp3 = createEnemy('spindle_turret', ARENA.cx + 22, ARENA.bottom - 98, 1.15);
    const bt1 = createEnemy('bellows_twin', ARENA.x + 142, ARENA.bottom - 142, 1.15);
    const bt2 = createEnemy('bellows_twin', ARENA.right - 148, ARENA.cy + 14, 1.15, { partnerId: bt1.id });
    bt1.partnerId = bt2.id;
    const cm1 = createEnemy('cinder_mortar', ARENA.x + 105, ARENA.cy - 52, 1.15);
    const fh1 = createEnemy('furnace_hound', ARENA.right - 115, ARENA.bottom - 122, 1.15);
    fh1.state = 'telegraph'; fh1.stateTimer = 24;
    fh1.lungeAngle = Math.atan2(p.y + 52 - fh1.y, p.x - fh1.x);
    engine.enemies = [sp1, sp2, sp3, bt1, bt2, cm1, fh1]; engine.waveTotalFoes = 9;

    engine.beams.push({
      id: nextEntityId(), kind: 'tether', x1: bt1.x, y1: bt1.y, x2: bt2.x, y2: bt2.y,
      aId: bt1.id, bId: bt2.id, width: 15, telegraph: 0, active: 45, sourceName: 'BELLOWS TWIN TETHER BEAM',
    });
    engine.hazards.push(
      { id: nextEntityId(), kind: 'mortar_ring', x: ARENA.cx + 165, y: ARENA.cy + 148, fromX: cm1.x, fromY: cm1.y, radius: 64, timer: 24, maxTimer: 68 },
      { id: nextEntityId(), kind: 'mortar_ring', x: ARENA.cx - 190, y: ARENA.cy - 120, fromX: cm1.x, fromY: cm1.y, radius: 60, timer: 42, maxTimer: 68 },
    );

    for (const tur of [sp1, sp2, sp3]) {
      for (const d of [58, 128]) {
        for (let s = 0; s < 4; s++) {
          const ang = (d === 58 ? 0.35 : 0.72) + (s * Math.PI) / 2;
          fireEnemyBullet(engine, tur.x + Math.cos(ang) * d, tur.y + Math.sin(ang) * d, ang, 195, { radius: 8.5, color: '#e6a230', core: '#fff7d6' });
        }
      }
    }

    // 3 crisp cyan-gold Graze Lightning Arcs: 2 skimmed bullets + exact snap onto Bellows Twin tether beam!
    const g1 = { x: p.x + 48, y: p.y - 28 };
    const g2 = { x: p.x - 44, y: p.y - 38 };
    const beamPt = pointSegDist(p.x, p.y, bt1.x, bt1.y, bt2.x, bt2.y);
    fireEnemyBullet(engine, g1.x, g1.y, 2.3, 200, { radius: 8.5, color: '#59b5ff', core: '#ffffff', kind: 'needle' });
    fireEnemyBullet(engine, g2.x, g2.y, 0.4, 200, { radius: 8.5, color: '#e6a230', core: '#fff7d6' });
    engine.grazeArcs.push(
      { x1: p.x, y1: p.y, x2: g1.x, y2: g1.y, life: 11, maxLife: 12 },
      { x1: p.x, y1: p.y, x2: g2.x, y2: g2.y, life: 11, maxLife: 12 },
      { x1: p.x, y1: p.y, x2: beamPt.cx, y2: beamPt.cy, life: 11, maxLife: 12 },
    );

    spawnIngot(engine, p.x + 84, p.y - 48, 450);
    spawnIngot(engine, p.x - 92, p.y + 18, 450);
    spawnPopup(engine, p.x + 36, p.y - 84, 'GRAZE +1,200 · ×4.5', '#6be5ff', 1.24, 'GOLD INGOT DROPPED!');
    spawnPopup(engine, p.x - 95, p.y + 116, 'BEAM GRAZE +980', '#6be5ff', 1.02);
    return;
  }

  if (shotName === 'wager') {
    engine.wave = 5; engine.waveTitle = 'Anvil Line'; engine.score = 342800; engine.frame = 300;
    engine.heldRelics = ['split_chime', 'brass_focus', 'quicksilver_dash', 'echo_parry'];
    engine.mods = computeRelicMods(engine.heldRelics);
    engine.wager = { id: 'stoke', name: 'STOKE THE KILN', mult: 2.5, densityMult: 1.25, cursedOneHp: false };

    p.x = ARENA.cx; p.y = ARENA.cy + 120; p.lives = 2; p.credits = 3;
    p.chain = 14; p.risk = 5.2; p.peakRisk = 5.8; p.wavePeakRisk = 5.8; p.bellMeter = 84;
    p.parries = 21; p.grazes = 34; p.waveHitsTaken = 0;
    engine.enemies = []; engine.boss = null;
    spawnIngot(engine, ARENA.cx - 120, ARENA.cy + 60, 500);
    spawnIngot(engine, ARENA.cx + 120, ARENA.cy + 80, 500);
    spawnParticles(engine, ARENA.cx, ARENA.cy - 40, 22, '#ffd85c', 160, 4.5);

    engine.wagerSummary = { clearedWave: 5, waveScoreGain: 98400, clearBonus: 31200, flawless: true, parries: 21, peakRisk: 5.8 };
    engine.wagerChoices = generateWagerChoices(engine.heldRelics, engine.rng);
    engine.state = 'wager';
    return;
  }

  if (shotName === 'gameover') {
    engine.wave = 6; engine.waveTitle = 'Kilnmaster Sanctum'; engine.score = 614920; engine.frame = 420;
    engine.heldRelics = ['split_chime', 'echo_parry', 'brass_focus', 'quicksilver_dash', 'aftershock_gong'];
    engine.mods = computeRelicMods(engine.heldRelics);
    engine.wager = { id: 'gambit', name: 'CRUCIBLE GAMBIT', mult: 4.0, densityMult: 1.35, cursedOneHp: true };

    p.x = ARENA.cx + 82; p.y = ARENA.cy + 58; p.aimAngle = -2.3;
    p.lives = 0; p.credits = 3; p.chain = 1; p.risk = 6.8; p.peakRisk = 7.4; p.wavePeakRisk = 7.4;
    p.bellMeter = 92; p.parries = 37; p.grazes = 64; p.kills = 58;
    p.scarf = Array.from({ length: 8 }, (_, i) => ({ x: p.x + i * 7, y: p.y + i * 5 }));

    const boss = createBoss('iron_kilnmaster', 6);
    boss.x = ARENA.cx - 64; boss.y = ARENA.cy - 58;
    boss.hp = Math.round(boss.maxHp * 0.28); boss.phase = 3;
    boss.beamState = 'active'; boss.beamTimer = 58; boss.beamCount = 4;
    boss.beamAngle = Math.atan2(p.y - boss.y, p.x - boss.x);
    engine.boss = boss;
    engine.enemies = [
      createEnemy('spindle_turret', ARENA.cx + 185, ARENA.cy - 40, 1.3),
      createEnemy('slag_beetle', ARENA.cx - 175, ARENA.cy + 120, 1.2),
    ];
    spawnParticles(engine, p.x, p.y, 26, '#ff4d33', 210, 5);
    spawnStarburst(engine, p.x, p.y, 54, '#ff6842', 14);

    engine.waveHistory = [
      { wave: 1, score: 34200, peakRisk: 2.2 },
      { wave: 2, score: 92800, peakRisk: 3.4 },
      { wave: 3, score: 198400, peakRisk: 4.8 },
      { wave: 4, score: 318600, peakRisk: 5.5 },
      { wave: 5, score: 472100, peakRisk: 6.6 },
    ];
    engine.triggerGameOver({
      sourceName: 'IRON KILNMASTER CROSS-BEAM', wave: 6,
      timingNote: 'Parry missed 4f (67ms) late',
      fixTip: 'Blink-Dash [Shift / RMB] passes cleanly through furnace beams!',
      hx: boss.x, hy: boss.y, px: p.x, py: p.y,
      headline: 'KILLED BY: IRON KILNMASTER CROSS-BEAM · WAVE 6',
      detail: 'Parry missed 4f (67ms) late · FIX → Blink-Dash [Shift / RMB] passes cleanly through furnace beams!',
    });
  }
}
