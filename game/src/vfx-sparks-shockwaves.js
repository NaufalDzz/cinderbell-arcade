// Harmonic Plasma Lightning, hollow razor-sharp Toll shockwaves, stained-glass shards, uncropped Kill-Cam, render pass.
import { STAGE_H, STAGE_W } from './constants.js';
import { TAU, disc, poly, radGrad, rrect, seg } from './canvas-primitives.js';
import { buildTelegraphs } from './enemy-telegraph-intents.js';
import { drawFoundryArena } from './arena-floor-renderer.js';
import { drawPlayer } from './hero-bellwarden-renderer.js';
import { drawBoss } from './boss-colossus-renderer.js';
import { drawEnemy } from './enemy-foundry-renderer.js';
import { drawGroundTelegraphs, drawOverlayTelegraphs } from './telegraph-overlay-renderer.js';

export class FoundryRenderer {
  constructor(canvas, kc) { this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.killCamCanvas = kc; this.killCamCtx = kc ? kc.getContext('2d') : null; }

  render(e) {
    const ctx = this.ctx; ctx.save();
    if (e.screenShake > 0) ctx.translate(Math.sin(e.frame * 3.7) * e.screenShake, Math.cos(e.frame * 4.3) * e.screenShake);
    const tele = buildTelegraphs(e);
    drawFoundryArena(ctx, e); drawGroundTelegraphs(ctx, tele, e.frame); drawBeams(ctx, e.beams); drawIngots(ctx, e.ingots);
    for (const en of e.enemies) drawEnemy(ctx, en, e.frame);
    drawBoss(ctx, e.boss, e.frame); drawPlayer(ctx, e); drawBullets(ctx, e.bullets);
    drawRingsAndArcs(ctx, e); drawGrazeAndParticles(ctx, e); drawStarbursts(ctx, e.starbursts);
    drawOverlayTelegraphs(ctx, tele, e.frame); drawPopupsAndBanner(ctx, e);
    ctx.restore();
  }

  captureKillCam(e, cause) {
    if (!this.killCamCtx) return;
    const kc = this.killCamCtx, w = this.killCamCanvas.width, h = this.killCamCanvas.height, cw = 680, ch = Math.round(cw * (h / w));
    const fx = e.boss ? cause.x * 0.48 + e.boss.x * 0.52 : cause.x, fy = e.boss ? cause.y * 0.36 + e.boss.y * 0.64 - 22 : cause.y;
    const sx = Math.max(0, Math.min(STAGE_W - cw, fx - cw * 0.5)), sy = Math.max(46, Math.min(STAGE_H - ch, fy - ch * 0.5));
    kc.clearRect(0, 0, w, h); kc.drawImage(this.canvas, sx, sy, cw, ch, 0, 0, w, h);
    kc.fillStyle = radGrad(kc, w * 0.5, h * 0.5, w * 0.28, w * 0.68, [[0, 'rgba(255,216,107,.04)'], [1, 'rgba(160,18,30,.32)']]); kc.fillRect(0, 0, w, h);

    const px = ((cause.x - sx) / cw) * w, py = ((cause.y - sy) / ch) * h;
    disc(kc, px, py, 24, null, '#ff3848', 3.2); disc(kc, px, py, 14, null, '#ffe588', 1.6);
    for (const [x1, y1, x2, y2] of [[px - 35, py, px - 12, py], [px + 12, py, px + 35, py], [px, py - 35, px, py - 12], [px, py + 12, px, py + 35]]) seg(kc, x1, y1, x2, y2, '#ff3848', 2.8);

    const bx = w - 196, by = h - 64;
    seg(kc, px + 22, py + 4, bx, by + 14, '#ffd86b', 2.4);
    rrect(kc, bx, by, 184, 30, 5, 'rgba(24,9,14,.96)', '#ff4a56', 2.2);
    kc.fillStyle = '#ffe88a'; kc.font = '900 11.5px system-ui,sans-serif'; kc.textAlign = 'center';
    kc.fillText('MISSED PARRY · 28ms LATE', bx + 92, by + 19);
    kc.fillStyle = 'rgba(16,10,16,.92)'; kc.fillRect(0, h - 26, w, 26); kc.fillStyle = '#ff4a56'; kc.fillRect(0, h - 26, w, 2);
    kc.fillStyle = '#fff1b8'; kc.font = '900 11px system-ui,sans-serif';
    kc.fillText(`WAVE ${cause.wave || e.wave} · ${e.boss?.name || cause.source} · SLOW-MO`, w * 0.5, h - 9);
  }
}

function drawRingsAndArcs(ctx, e) {
  for (const r of e.rings) {
    const a = r.life / Math.max(1, r.maxLife); ctx.save(); ctx.globalAlpha = a;
    if (r.toll) {
      disc(ctx, r.x, r.y, r.r, radGrad(ctx, r.x, r.y, Math.max(4, r.r * 0.87), r.r, [[0, 'rgba(255,216,96,0)'], [0.55, 'rgba(255,204,72,.28)'], [0.85, 'rgba(255,252,216,.65)'], [1, 'rgba(66,224,210,.38)']]));
      disc(ctx, r.x, r.y, r.r, null, '#ffe57a', 7.5 * a + 3); disc(ctx, r.x, r.y, Math.max(4, r.r - 9), null, '#5ef7ea', 3); disc(ctx, r.x, r.y, r.r + 3, null, '#fffce6', 2.2);
    } else {
      if (r.harmonic) disc(ctx, r.x, r.y, r.r, radGrad(ctx, r.x, r.y, Math.max(2, r.r * 0.82), r.r, [[0, 'rgba(255,216,92,0)'], [0.75, 'rgba(255,216,96,.12)'], [1, 'rgba(255,236,142,.26)']]));
      disc(ctx, r.x, r.y, r.r, null, r.color, r.harmonic ? 4.5 * a + 2 : 3 * a + 1);
      if (r.harmonic) disc(ctx, r.x, r.y, Math.max(4, r.r - 6), null, '#fff9dd', 1.6);
    }
    ctx.restore();
  }
  for (const arc of e.harmonicArcs) {
    ctx.save(); ctx.globalAlpha = Math.min(1, (arc.life / Math.max(1, arc.maxLife)) * 1.45); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const main = buildBolt(arc.x1, arc.y1, arc.x2, arc.y2, arc.seed, 18, 19), sub = buildBolt(arc.x1, arc.y1, arc.x2, arc.y2, arc.seed + 19, 14, 28);
    for (const [pts, col, lw] of [[main, 'rgba(255,168,36,.32)', 20], [sub, 'rgba(66,224,210,.55)', 2.4], [main, '#ffd24c', 5.8], [main, '#fff', 2.2]]) {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
    }
    disc(ctx, arc.x2, arc.y2, 34, radGrad(ctx, arc.x2, arc.y2, 2, 34, [[0, 'rgba(255,255,244,.9)'], [0.5, 'rgba(255,212,72,.45)'], [1, 'rgba(255,212,72,0)']]));
    ctx.restore();
  }
}

function buildBolt(x1, y1, x2, y2, seed, segs, amp) {
  const pts = [{ x: x1, y: y1 }], dx = x2 - x1, dy = y2 - y1, len = Math.max(1, Math.hypot(dx, dy)), nx = -dy / len, ny = dx / len;
  for (let i = 1; i < segs; i++) { const t = i / segs, j = (Math.sin(seed * 1.13 + i * 4.7) * 0.65 + Math.cos(seed * 0.61 + i * 8.3) * 0.35) * amp * Math.sin(t * Math.PI); pts.push({ x: x1 + dx * t + nx * j, y: y1 + dy * t + ny * j }); }
  pts.push({ x: x2, y: y2 }); return pts;
}

function drawBullets(ctx, bullets) {
  for (const b of bullets) {
    ctx.save();
    if (!b.fromEnemy) {
      ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx));
      ctx.fillStyle = 'rgba(255,220,96,.46)'; ctx.beginPath(); ctx.ellipse(-18, 0, 42, 13, 0, 0, TAU); ctx.fill();
      poly(ctx, [28, 0, -20, -10, -10, 0, -20, 10], '#fff9d6', '#ffaa28', 2.8);
    } else if (b.parryable) { disc(ctx, b.x, b.y, b.r + 9, 'rgba(255,216,107,.42)'); disc(ctx, b.x, b.y, b.r, '#ffd86b', '#090b12', 2.6); disc(ctx, b.x - 2, b.y - 2, b.r * 0.44, '#fff'); }
    else { disc(ctx, b.x, b.y, b.r + 5, 'rgba(255,58,68,.28)'); disc(ctx, b.x, b.y, b.r, '#ff3d4a', '#090b12', 2.2); disc(ctx, b.x - 1.5, b.y - 1.5, b.r * 0.4, '#ffe0c2'); }
    ctx.restore();
  }
}

function drawBeams(ctx, beams) {
  for (const bm of beams) {
    ctx.save();
    if (bm.telegraph > 0) { ctx.setLineDash([12, 6]); seg(ctx, bm.x1, bm.y1, bm.x2, bm.y2, 'rgba(255,90,52,.72)', 4); ctx.setLineDash([]); }
    else { const w = bm.width || 16; ctx.lineCap = 'round'; for (const [c, lw] of [['rgba(255,140,38,.36)', w * 2.4], ['#ff6a22', w * 1.15], ['#fff9d6', w * 0.48]]) seg(ctx, bm.x1, bm.y1, bm.x2, bm.y2, c, lw); }
    ctx.restore();
  }
}

function drawIngots(ctx, ingots) {
  for (const ig of ingots) { ctx.save(); ctx.translate(ig.x, ig.y + Math.sin(ig.bob) * 3); poly(ctx, [-11, 5, -7, -5, 7, -5, 11, 5], '#ffd86b', '#090b12', 2); ctx.fillStyle = '#fff8d4'; ctx.fillRect(-5, -3, 10, 3); ctx.restore(); }
}

function drawGrazeAndParticles(ctx, e) {
  for (const ga of e.grazeArcs) { ctx.save(); ctx.globalAlpha = ga.life / ga.maxLife; ctx.strokeStyle = '#5ef7ea'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(ga.x1, ga.y1); ctx.lineTo((ga.x1 + ga.x2) * 0.5 + 8, (ga.y1 + ga.y2) * 0.5 - 8); ctx.lineTo(ga.x2, ga.y2); ctx.stroke(); ctx.restore(); }
  for (const pt of e.particles) {
    ctx.save(); ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife); ctx.translate(pt.x, pt.y);
    if (pt.shard) { ctx.rotate(pt.rot || 0); poly(ctx, [pt.size * 1.6, 0, -pt.size, -pt.size * 0.75, -pt.size * 0.4, pt.size * 0.85], pt.color, '#090b12', 1.2); }
    else disc(ctx, 0, 0, pt.size, pt.color);
    ctx.restore();
  }
}

function drawStarbursts(ctx, bursts) {
  for (const sb of bursts) {
    const a = sb.life / sb.maxLife; ctx.save(); ctx.translate(sb.x, sb.y); ctx.rotate(sb.rot); ctx.globalAlpha = a;
    disc(ctx, 0, 0, sb.r * 0.76, radGrad(ctx, 0, 0, 2, sb.r * 0.76, [[0, 'rgba(255,253,234,.82)'], [0.45, sb.color === '#ff444f' ? 'rgba(255,68,79,.44)' : 'rgba(255,212,76,.38)'], [1, 'rgba(255,212,76,0)']]));
    disc(ctx, 0, 0, sb.r * 0.34 * (1.2 - a * 0.3), null, '#fff9de', 2.6); ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const ang = (i / 12) * TAU, r0 = sb.r * 0.22, r1 = sb.r * (i % 2 ? 0.62 : 0.96); seg(ctx, Math.cos(ang) * r0, Math.sin(ang) * r0, Math.cos(ang) * r1, Math.sin(ang) * r1, i % 2 ? sb.color : '#fff', i % 2 ? 2 : 3.2); }
    ctx.restore();
  }
}

function drawPopupsAndBanner(ctx, e) {
  for (const pp of e.popups) {
    ctx.save(); ctx.globalAlpha = Math.min(1, (pp.life / pp.maxLife) * 1.5); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.font = `900 ${Math.round(18 * (pp.scale || 1))}px system-ui,sans-serif`;
    if (pp.scale >= 1.35) {
      const bw = ctx.measureText(pp.text).width + 38;
      rrect(ctx, pp.x - bw * 0.5, pp.y - 24, bw, pp.sub ? 50 : 34, 9, 'rgba(18,8,14,.82)', 'rgba(255,224,112,.68)', 1.8);
    }
    ctx.lineWidth = 7.5; ctx.strokeStyle = 'rgba(12,6,10,.96)';
    ctx.strokeText(pp.text, pp.x, pp.y); ctx.fillStyle = pp.color; ctx.fillText(pp.text, pp.x, pp.y);
    if (pp.sub) { ctx.font = '900 12px system-ui,sans-serif'; ctx.lineWidth = 6; ctx.strokeText(pp.sub, pp.x, pp.y + 18); ctx.fillStyle = '#fff4d4'; ctx.fillText(pp.sub, pp.x, pp.y + 18); }
    ctx.restore();
  }
  if (e.banner) {
    const b = e.banner, y = STAGE_H - 96; ctx.save(); ctx.globalAlpha = Math.min(1, b.life / 18);
    ctx.font = '900 18px system-ui,sans-serif'; const w = Math.max(340, ctx.measureText(b.text).width + 48);
    rrect(ctx, STAGE_W * 0.5 - w * 0.5, y - 22, w, b.sub ? 46 : 32, 8, 'rgba(20,12,16,.9)', b.color, 2.4);
    ctx.fillStyle = b.color; ctx.textAlign = 'center'; ctx.fillText(b.text, STAGE_W * 0.5, y - 1);
    if (b.sub) { ctx.fillStyle = '#f6edd8'; ctx.font = '700 11.5px system-ui,sans-serif'; ctx.fillText(b.sub, STAGE_W * 0.5, y + 16); }
    ctx.restore();
  }
}
