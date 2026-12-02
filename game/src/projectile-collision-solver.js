// Bullet, beam, and mortar shell collision solver against player, enemies, and bosses.

import { ARENA, DT, PLAYER_CFG } from './constants.js';
import { pointToSegDist } from './bell-resonance-waves.js';

export function updateBulletsAndBeams(engine, hurtPlayer) {
  const p = engine.player;
  for (let i = engine.bullets.length - 1; i >= 0; i--) {
    const b = engine.bullets[i];
    b.x += b.vx * DT; b.y += b.vy * DT;
    if (--b.life <= 0 || b.x < ARENA.x - 40 || b.x > ARENA.right + 40 || b.y < ARENA.y - 40 || b.y > ARENA.bottom + 40) {
      engine.bullets.splice(i, 1); continue;
    }
    if (b.fromEnemy) {
      if (Math.hypot(b.x - p.x, b.y - p.y) <= PLAYER_CFG.radius + b.r - 2) {
        engine.bullets.splice(i, 1);
        hurtPlayer(engine, b.source || 'MOLTEN ORB', 'Strike [LMB / Space] inside golden [PARRY!] ring!');
      }
    } else {
      let consumed = false;
      for (const e of engine.enemies) {
        if (Math.hypot(b.x - e.x, b.y - e.y) <= e.radius + b.r + 4) {
          engine.damageEnemy(e, 68, true, 'PARRY BOLT');
          if (--b.pierce <= 0) { consumed = true; break; }
        }
      }
      if (!consumed && engine.boss && Math.hypot(b.x - engine.boss.x, b.y - engine.boss.y) <= engine.boss.radius + b.r + 4) {
        engine.damageBoss(74, true);
        consumed = true;
      }
      if (consumed) engine.bullets.splice(i, 1);
    }
  }

  for (let i = engine.beams.length - 1; i >= 0; i--) {
    const bm = engine.beams[i];
    if (bm.grazeCd > 0) bm.grazeCd--;
    if (bm.telegraph > 0) { bm.telegraph--; continue; }
    bm.active = true;
    if (--bm.life <= 0) { engine.beams.splice(i, 1); continue; }
    if (pointToSegDist(p.x, p.y, bm.x1, bm.y1, bm.x2, bm.y2) <= PLAYER_CFG.radius + (bm.width || 12) * 0.5) {
      hurtPlayer(engine, bm.source || 'CLAPPER LANCE', 'Blink-Dash [Shift / RMB] crosses active beams safely!');
    }
  }

  for (let i = engine.hazards.length - 1; i >= 0; i--) {
    const h = engine.hazards[i];
    if (--h.timer <= 0) {
      engine.spawnStarburst(h.x, h.y, h.r * 1.15, '#ff7838', 14);
      if (Math.hypot(p.x - h.x, p.y - h.y) <= h.r + PLAYER_CFG.radius - 4) {
        hurtPlayer(engine, 'CINDER MORTAR SHELL', 'Dash outside crimson landing reticle before detonation!');
      }
      engine.hazards.splice(i, 1);
    }
  }
}
