// Multi-layer Harmonic Plasma Lightning, translucent impact blooms, bullets, beams, Kill-Cam capture, main render pass.

import { STAGE_H, STAGE_W } from './constants.js';
import { buildTelegraphs } from './enemy-telegraph-intents.js';
import { drawFoundryArena } from './arena-floor-renderer.js';
import { drawBoss, drawEnemy, drawPlayer } from './entity-brass-renderer.js';
import { drawGroundTelegraphs, drawOverlayTelegraphs } from './telegraph-overlay-renderer.js';

export class FoundryRenderer {
  constructor(canvas, killCamCanvas) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d');
    this.killCamCanvas = killCamCanvas; this.killCamCtx = killCamCanvas ? killCamCanvas.getContext('2d') : null;
  }

  render(engine) {
    const ctx = this.ctx;
    ctx.save();
    if (engine.screenShake > 0) ctx.translate(Math.sin(engine.frame * 3.7) * engine.screenShake, Math.cos(engine.frame * 4.3) * engine.screenShake);
    const telegraphs = buildTelegraphs(engine);
    drawFoundryArena(ctx, engine);
    drawGroundTelegraphs(ctx, telegraphs);
    drawBeams(ctx, engine.beams);
    drawIngots(ctx, engine.ingots);
    for (const e of engine.enemies) drawEnemy(ctx, e);
    drawBoss(ctx, engine.boss, engine.frame);
    drawPlayer(ctx, engine);
    drawBullets(ctx, engine.bullets);
    drawHarmonicRingsAndArcs(ctx, engine);
    drawGrazeArcsAndParticles(ctx, engine);
    drawStarbursts(ctx, engine.starbursts);
    drawOverlayTelegraphs(ctx, telegraphs, engine.frame);
    drawPopupsAndBanner(ctx, engine);
    ctx.restore();
  }

  captureKillCam(engine, cause) {
    if (!this.killCamCtx) return;
    const kc = this.killCamCtx, w = this.killCamCanvas.width, h = this.killCamCanvas.height;
    const cropW = 580, cropH = Math.round(cropW * (h / w));
    const fx = engine.boss ? cause.x * 0.62 + engine.boss.x * 0.38 : cause.x;
    const fy = engine.boss ? cause.y * 0.62 + engine.boss.y * 0.38 : cause.y;
    const sx = Math.max(0, Math.min(STAGE_W - cropW, fx - cropW * 0.5));
    const sy = Math.max(0, Math.min(STAGE_H - cropH, fy - cropH * 0.5));
    kc.clearRect(0, 0, w, h); kc.drawImage(this.canvas, sx, sy, cropW, cropH, 0, 0, w, h);
    const px = ((cause.x - sx) / cropW) * w, py = ((cause.y - sy) / cropH) * h;
    kc.strokeStyle = '#ff3844'; kc.lineWidth = 2.6;
    kc.beginPath(); kc.arc(px, py, 24, 0, Math.PI * 2); kc.stroke();
    kc.beginPath(); kc.moveTo(px - 34, py); kc.lineTo(px - 12, py); kc.moveTo(px + 12, py); kc.lineTo(px + 34, py);
    kc.moveTo(px, py - 34); kc.lineTo(px, py - 12); kc.moveTo(px, py + 12); kc.lineTo(px, py + 34); kc.stroke();
    kc.fillStyle = 'rgba(10,12,20,.92)'; kc.fillRect(px + 24, py - 24, 88, 18);
    kc.strokeStyle = '#ff4d57'; kc.lineWidth = 1.4; kc.strokeRect(px + 24, py - 24, 88, 18);
    kc.fillStyle = '#ffe588'; kc.font = '900 10px system-ui,sans-serif'; kc.textAlign = 'center';
    kc.fillText('MISS +28ms', px + 68, py - 12);
    kc.fillStyle = 'rgba(10,12,20,.9)'; kc.fillRect(8, h - 26, w - 16, 20); kc.strokeRect(8, h - 26, w - 16, 20);
    kc.fillStyle = '#ffe588'; kc.font = '800 10.5px system-ui,sans-serif';
    kc.fillText(`FATAL: ${cause.source} · ${cause.timing}`, w * 0.5, h - 12);
  }
}

function drawHarmonicRingsAndArcs(ctx, engine) {
  for (const r of engine.rings) {
    const a = r.life / r.maxLife; ctx.save(); ctx.globalAlpha = a;
    if (r.harmonic) { ctx.fillStyle = 'rgba(255,218,96,.1)'; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = r.color; ctx.lineWidth = r.harmonic ? 4.5 * a + 1.8 : 3 * a + 1;
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }
  for (const arc of engine.harmonicArcs) {
    ctx.save(); ctx.globalAlpha = Math.min(1, (arc.life / Math.max(1, arc.maxLife)) * 1.45); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const main = buildBolt(arc.x1, arc.y1, arc.x2, arc.y2, arc.seed, 18, 18);
    const sub = buildBolt(arc.x1, arc.y1, arc.x2, arc.y2, arc.seed + 19, 14, 28);
    ctx.strokeStyle = 'rgba(255,170,36,.28)'; ctx.lineWidth = 18; strokePoly(ctx, main);
    ctx.strokeStyle = 'rgba(255,224,108,.62)'; ctx.lineWidth = 2.2; strokePoly(ctx, sub);
    ctx.strokeStyle = '#ffcf48'; ctx.lineWidth = 5.4; strokePoly(ctx, main);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.1; strokePoly(ctx, main);
    const cg = ctx.createRadialGradient(arc.x2, arc.y2, 2, arc.x2, arc.y2, 34);
    cg.addColorStop(0, 'rgba(255,255,240,.9)'); cg.addColorStop(0.5, 'rgba(255,212,72,.45)'); cg.addColorStop(1, 'rgba(255,212,72,0)');
    ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(arc.x2, arc.y2, 34, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
}

function buildBolt(x1, y1, x2, y2, seed, segs, amp) {
  const pts = [{ x: x1, y: y1 }], dx = x2 - x1, dy = y2 - y1, len = Math.max(1, Math.hypot(dx, dy)), nx = -dy / len, ny = dx / len;
  for (let i = 1; i < segs; i++) {
    const t = i / segs, j = (Math.sin(seed * 1.13 + i * 4.7) * 0.65 + Math.cos(seed * 0.61 + i * 8.3) * 0.35) * amp * Math.sin(t * Math.PI);
    pts.push({ x: x1 + dx * t + nx * j, y: y1 + dy * t + ny * j });
  }
  pts.push({ x: x2, y: y2 }); return pts;
}

function strokePoly(ctx, pts) { ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke(); }

function drawBullets(ctx, bullets) {
  for (const b of bullets) {
    ctx.save();
    if (!b.fromEnemy) {
      ctx.translate(b.x, b.y); ctx.rotate(Math.atan2(b.vy, b.vx));
      ctx.fillStyle = 'rgba(255,224,102,.35)'; ctx.beginPath(); ctx.ellipse(-14, 0, 34, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff9d6'; ctx.strokeStyle = '#ffaa28'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-18, -8); ctx.lineTo(-10, 0); ctx.lineTo(-18, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (b.parryable) {
      ctx.fillStyle = 'rgba(255,216,107,.35)'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd86b'; ctx.strokeStyle = '#090b12'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(b.x - 2, b.y - 2, b.r * 0.42, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#ff424c'; ctx.strokeStyle = '#090b12'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd4b8'; ctx.beginPath(); ctx.arc(b.x - 1.5, b.y - 1.5, b.r * 0.38, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
}

function drawBeams(ctx, beams) {
  for (const bm of beams) {
    ctx.save();
    if (bm.telegraph > 0) {
      ctx.strokeStyle = 'rgba(255,80,56,.65)'; ctx.lineWidth = 3; ctx.setLineDash([10, 6]);
      ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke(); ctx.setLineDash([]);
    } else {
      ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,76,36,.42)'; ctx.lineWidth = (bm.width || 16) * 1.9;
      ctx.beginPath(); ctx.moveTo(bm.x1, bm.y1); ctx.lineTo(bm.x2, bm.y2); ctx.stroke();
      ctx.strokeStyle = '#ff5c28'; ctx.lineWidth = bm.width || 14; ctx.stroke();
      ctx.strokeStyle = '#fff5cc'; ctx.lineWidth = (bm.width || 14) * 0.44; ctx.stroke();
    }
    ctx.restore();
  }
}

function drawIngots(ctx, ingots) {
  for (const ig of ingots) {
    ctx.save(); ctx.translate(ig.x, ig.y + Math.sin(ig.bob) * 3); ctx.fillStyle = '#ffd86b'; ctx.strokeStyle = '#090b12'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-10, 5); ctx.lineTo(-7, -5); ctx.lineTo(7, -5); ctx.lineTo(10, 5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  }
}

function drawGrazeArcsAndParticles(ctx, engine) {
  for (const ga of engine.grazeArcs) {
    ctx.save(); ctx.globalAlpha = ga.life / ga.maxLife; ctx.strokeStyle = '#42e0d2'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(ga.x1, ga.y1); ctx.lineTo((ga.x1 + ga.x2) * 0.5 + 8, (ga.y1 + ga.y2) * 0.5 - 8); ctx.lineTo(ga.x2, ga.y2); ctx.stroke(); ctx.restore();
  }
  for (const pt of engine.particles) {
    ctx.save(); ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife); ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
}

function drawStarbursts(ctx, bursts) {
  for (const sb of bursts) {
    const a = sb.life / sb.maxLife; ctx.save(); ctx.translate(sb.x, sb.y); ctx.rotate(sb.rot); ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, sb.r * 0.72);
    g.addColorStop(0, 'rgba(255,252,230,.82)'); g.addColorStop(0.45, sb.color === '#ff444f' ? 'rgba(255,68,79,.42)' : 'rgba(255,212,76,.38)'); g.addColorStop(1, 'rgba(255,212,76,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, sb.r * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff9de'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(0, 0, sb.r * 0.34 * (1.2 - a * 0.3), 0, Math.PI * 2); ctx.stroke();
    ctx.lineCap = 'round';
    for (let i = 0; i < 10; i++) {
      const ang = (i / 10) * Math.PI * 2, r0 = sb.r * 0.24, r1 = sb.r * (i % 2 === 0 ? 0.95 : 0.62);
      ctx.strokeStyle = i % 2 === 0 ? '#fff' : sb.color; ctx.lineWidth = i % 2 === 0 ? 3.2 : 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(ang) * r0, Math.sin(ang) * r0); ctx.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1); ctx.stroke();
    }
    ctx.restore();
  }
}

function drawPopupsAndBanner(ctx, engine) {
  for (const pp of engine.popups) {
    ctx.save(); ctx.globalAlpha = Math.min(1, (pp.life / pp.maxLife) * 1.5);
    ctx.font = `900 ${Math.round(16 * (pp.scale || 1))}px system-ui,sans-serif`; ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(7,9,16,.94)'; ctx.strokeText(pp.text, pp.x, pp.y); ctx.fillStyle = pp.color; ctx.fillText(pp.text, pp.x, pp.y);
    if (pp.sub) { ctx.font = '800 11px system-ui,sans-serif'; ctx.strokeText(pp.sub, pp.x, pp.y + 15); ctx.fillStyle = '#f6edd8'; ctx.fillText(pp.sub, pp.x, pp.y + 15); }
    ctx.restore();
  }
  if (engine.banner) {
    const b = engine.banner, y = STAGE_H - 96; ctx.save(); ctx.globalAlpha = Math.min(1, b.life / 18);
    ctx.font = '900 17px system-ui,sans-serif'; const w = Math.max(320, ctx.measureText(b.text).width + 44);
    ctx.fillStyle = 'rgba(11,14,24,.88)'; ctx.strokeStyle = b.color; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(STAGE_W * 0.5 - w * 0.5, y - 20, w, b.sub ? 44 : 30, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = b.color; ctx.textAlign = 'center'; ctx.fillText(b.text, STAGE_W * 0.5, y - 1);
    if (b.sub) { ctx.fillStyle = '#d7e0f2'; ctx.font = '700 11px system-ui,sans-serif'; ctx.fillText(b.sub, STAGE_W * 0.5, y + 15); }
    ctx.restore();
  }
}
