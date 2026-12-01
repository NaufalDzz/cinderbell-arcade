// Hand-inked woodblock Canvas2D renderer: Bellfoundry casting floor, high-contrast 1.38x bosses,
// heroic Foundry Striker, 1.24x enemies, ARENA-clipped beams, comic starbursts & annotated Kill-Cam.

import { ARENA, PALETTE, PLAYER_CFG, STAGE_H, STAGE_W } from './constants.js';

const PI2 = Math.PI * 2;
const INK = PALETTE.ink;

function circ(g, x, y, r, fill, lw = 2.6, stroke = INK) {
  g.beginPath(); g.arc(x, y, r, 0, PI2);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (lw > 0 && stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}

function poly(g, pts, fill, lw = 2.6, stroke = INK) {
  g.beginPath();
  for (let i = 0; i < pts.length; i += 2) i ? g.lineTo(pts[i], pts[i + 1]) : g.moveTo(pts[i], pts[i + 1]);
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (lw > 0 && stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}

function seg(g, x1, y1, x2, y2, stroke, lw = 2, dash = null) {
  g.strokeStyle = stroke; g.lineWidth = lw;
  if (dash) g.setLineDash(dash);
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  if (dash) g.setLineDash([]);
}

function rrect(g, x, y, w, h, r, fill, lw = 2.6, stroke = INK) {
  g.beginPath(); g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (lw > 0 && stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}

function inkText(g, text, x, y, font, fill, lw = 5) {
  g.font = font; g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round';
  g.strokeText(text, x, y); g.fillStyle = fill; g.fillText(text, x, y);
}

export class FoundryRenderer {
  constructor(canvas, killCamCanvas) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d');
    this.killCamCanvas = killCamCanvas; this.bgCanvas = this._buildCourtyardBg();
  }

  _buildCourtyardBg() {
    const c = document.createElement('canvas'); c.width = STAGE_W; c.height = STAGE_H;
    const g = c.getContext('2d');

    const bg = g.createLinearGradient(0, 0, 0, STAGE_H);
    bg.addColorStop(0, '#0d192b'); bg.addColorStop(0.5, '#162842'); bg.addColorStop(1, '#0e1b2f');
    g.fillStyle = bg; g.fillRect(0, 0, STAGE_W, STAGE_H);

    // Molten ember gutter framing the playable pit
    const pad = 12, mg = g.createLinearGradient(ARENA.x - pad, ARENA.y - pad, ARENA.right + pad, ARENA.bottom + pad);
    mg.addColorStop(0, '#c8421f'); mg.addColorStop(0.35, '#f28729'); mg.addColorStop(0.65, '#ffcb52'); mg.addColorStop(1, '#c8421f');
    g.fillStyle = mg; g.fillRect(ARENA.x - pad, ARENA.y - pad, ARENA.w + pad * 2, ARENA.h + pad * 2);
    g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(ARENA.x - pad, ARENA.y - pad, ARENA.w + pad * 2, ARENA.h + pad * 2);

    g.save(); g.beginPath(); g.rect(ARENA.x, ARENA.y, ARENA.w, ARENA.h); g.clip();

    const fl = g.createRadialGradient(ARENA.cx, ARENA.cy, 45, ARENA.cx, ARENA.cy, 530);
    fl.addColorStop(0, '#233958'); fl.addColorStop(0.68, '#192a44'); fl.addColorStop(1, '#122035');
    g.fillStyle = fl; g.fillRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);

    const tile = 48;
    for (let y = ARENA.y; y < ARENA.bottom; y += tile) {
      const off = (Math.floor((y - ARENA.y) / tile) % 2) * 24;
      for (let x = ARENA.x - off; x < ARENA.right; x += tile) {
        const h = ((x * 37 + y * 17) >>> 0) % 7;
        g.fillStyle = h < 2 ? 'rgba(255,235,195,0.032)' : h === 5 ? 'rgba(8,14,24,0.16)' : 'rgba(255,255,255,0.01)';
        g.fillRect(x + 1, y + 1, tile - 2, tile - 2);
        g.strokeStyle = 'rgba(10,16,28,0.5)'; g.lineWidth = 1.4; g.strokeRect(x, y, tile, tile);
      }
    }

    // Soft sunken molten-bronze casting grooves from 4 corners into central bell mold
    const corners = [[ARENA.x, ARENA.y], [ARENA.right, ARENA.y], [ARENA.x, ARENA.bottom], [ARENA.right, ARENA.bottom]];
    for (const [cx, cy] of corners) {
      const a = Math.atan2(ARENA.cy - cy, ARENA.cx - cx);
      const ex = ARENA.cx - Math.cos(a) * 172, ey = ARENA.cy - Math.sin(a) * 172;
      seg(g, cx, cy, ex, ey, 'rgba(10,16,26,0.48)', 13);
      seg(g, cx, cy, ex, ey, 'rgba(210,95,38,0.28)', 6.5);
      seg(g, cx, cy, ex, ey, 'rgba(255,198,84,0.18)', 2.2);
    }

    // 4 Cardinal riveted iron catwalk bridges over furnace vents
    for (const [vx, vy, h] of [[ARENA.cx, ARENA.y + 42, 1], [ARENA.cx, ARENA.bottom - 42, 1], [ARENA.x + 56, ARENA.cy, 0], [ARENA.right - 56, ARENA.cy, 0]]) {
      const rw = h ? 116 : 40, rh = h ? 34 : 116;
      g.fillStyle = 'rgba(224,92,34,0.3)'; g.fillRect(vx - rw / 2, vy - rh / 2, rw, rh);
      g.strokeStyle = '#121824'; g.lineWidth = 2.6; g.strokeRect(vx - rw / 2, vy - rh / 2, rw, rh);
      if (h) for (let bx = vx - rw / 2 + 12; bx < vx + rw / 2; bx += 14) seg(g, bx, vy - rh / 2, bx, vy + rh / 2, 'rgba(170,190,214,0.25)', 2);
      else for (let by = vy - rh / 2 + 12; by < vy + rh / 2; by += 14) seg(g, vx - rw / 2, by, vx + rw / 2, by, 'rgba(170,190,214,0.25)', 2);
      for (const [rx, ry] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) circ(g, vx + rx * (rw / 2 - 5), vy + ry * (rh / 2 - 5), 2.2, '#b68938', 1);
    }

    const rim = g.createRadialGradient(ARENA.cx, ARENA.cy, 290, ARENA.cx, ARENA.cy, 520);
    rim.addColorStop(0, 'rgba(240,124,41,0)'); rim.addColorStop(1, 'rgba(230,88,36,0.28)');
    g.fillStyle = rim; g.fillRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);

    // Central Great Bell Casting Mold & 16-point Brass Tuning Compass
    g.save(); g.translate(ARENA.cx, ARENA.cy);
    circ(g, 0, 0, 174, null, 7, 'rgba(13,20,33,0.72)');
    circ(g, 0, 0, 174, null, 3.2, 'rgba(232,168,54,0.46)');
    g.setLineDash([10, 7]); circ(g, 0, 0, 134, null, 2, 'rgba(232,168,54,0.34)'); g.setLineDash([]);
    circ(g, 0, 0, 62, 'rgba(229,164,50,0.08)', 2.4, 'rgba(232,168,54,0.42)');
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8, inn = i % 2 === 0 ? 142 : 156;
      seg(g, Math.cos(a) * inn, Math.sin(a) * inn, Math.cos(a) * 172, Math.sin(a) * 172, 'rgba(232,168,54,0.42)', i % 2 === 0 ? 2.5 : 1.5);
    }
    g.fillStyle = 'rgba(232,168,54,0.18)'; g.strokeStyle = 'rgba(232,168,54,0.48)'; g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(0, -32); g.quadraticCurveTo(25, -28, 28, 10); g.lineTo(35, 22); g.lineTo(-35, 22); g.lineTo(-28, 10); g.quadraticCurveTo(-25, -28, 0, -32); g.closePath();
    g.fill(); g.stroke();
    circ(g, 0, 26, 6, 'rgba(232,168,54,0.36)', 1.8, 'rgba(232,168,54,0.5)');
    g.restore();

    // Scalloped woodblock arches + hanging hoist chains
    g.fillStyle = 'rgba(10,16,28,0.52)';
    for (let x = ARENA.x; x < ARENA.right; x += 48) {
      g.beginPath(); g.arc(x + 24, ARENA.bottom + 5, 24, Math.PI, 0); g.fill();
      g.beginPath(); g.arc(x + 24, ARENA.y - 5, 22, 0, Math.PI); g.fill();
    }
    seg(g, ARENA.x + 20, ARENA.y, ARENA.x + 92, ARENA.y + 72, 'rgba(232,168,54,0.35)', 3, [7, 4]);
    seg(g, ARENA.right - 20, ARENA.y, ARENA.right - 92, ARENA.y + 72, 'rgba(232,168,54,0.35)', 3, [7, 4]);
    g.restore();

    g.strokeStyle = INK; g.lineWidth = 3.5; g.strokeRect(ARENA.x, ARENA.y, ARENA.w, ARENA.h);
    for (const [cx, cy] of corners) { circ(g, cx, cy, 20, '#3a4659', 2.8); circ(g, cx, cy, 13, '#d97828', 2.2); circ(g, cx, cy, 7, '#ffe585', 0); }
    return c;
  }

  render(engine) {
    const g = this.ctx; g.save();
    if (engine.screenShake > 0) g.translate((Math.sin(engine.frame * 2.3) * engine.screenShake) | 0, (Math.cos(engine.frame * 3.1) * engine.screenShake) | 0);
    g.drawImage(this.bgCanvas, 0, 0);
    this._drawAmbientSparks(g, engine.frame);

    g.save(); g.beginPath(); g.rect(ARENA.x, ARENA.y, ARENA.w, ARENA.h); g.clip();
    this._drawHazards(g, engine); this._drawBeams(g, engine); this._drawRings(g, engine);
    g.restore();

    this._drawIngots(g, engine);
    for (const af of engine.afterimages) { g.save(); g.globalAlpha = (af.life / af.maxLife) * 0.45; circ(g, af.x, af.y, 17, '#5ee0d4', 2); g.restore(); }
    for (const e of engine.enemies) this._drawEnemy(g, e, engine.frame);
    if (engine.boss && engine.boss.hp > 0) this._drawBoss(g, engine.boss, engine.frame);
    this._drawBullets(g, engine);
    this._drawStarbursts(g, engine);
    this._drawPlayer(g, engine);
    this._drawGrazeArcs(g, engine);
    for (const pt of engine.particles) { g.save(); g.globalAlpha = Math.max(0, pt.life / pt.maxLife); circ(g, pt.x, pt.y, pt.size, pt.color, 1.6); g.restore(); }
    this._drawPopups(g, engine);
    this._drawBanner(g, engine);
    g.restore();
  }

  _drawAmbientSparks(g, frame) {
    for (let i = 0; i < 16; i++) {
      const ph = (frame * 0.6 + i * 37) % 100, a = Math.sin((ph / 100) * Math.PI) * 0.72, side = i % 4;
      let x = ARENA.x + ((i * 193) % ARENA.w), y = ARENA.y - 6;
      if (side === 1) y = ARENA.bottom + 6;
      if (side === 2) { x = ARENA.x - 6; y = ARENA.y + ((i * 151) % ARENA.h); }
      if (side === 3) { x = ARENA.right + 6; y = ARENA.y + ((i * 173) % ARENA.h); }
      circ(g, x, y - ph * 0.22, 2.3, `rgba(255,212,92,${a.toFixed(2)})`, 0);
    }
  }

  _drawHazards(g, engine) {
    for (const h of engine.hazards) {
      if (h.kind === 'ember_pool') {
        g.save(); g.globalAlpha = Math.min(0.78, h.timer / 40);
        circ(g, h.x, h.y, h.radius, '#e85d26', 2.4); circ(g, h.x, h.y, h.radius * 0.5, '#ffd05c', 0); g.restore();
      } else if (h.kind === 'mortar_ring') {
        const pr = 1 - h.timer / h.maxTimer;
        circ(g, h.x, h.y, h.radius, `rgba(224,68,38,${(0.14 + pr * 0.22).toFixed(2)})`, 0);
        g.setLineDash([8, 6]); circ(g, h.x, h.y, h.radius, null, 2.8, '#ffcb52'); g.setLineDash([]);
        circ(g, h.x, h.y, Math.max(4, h.radius * pr), null, 2.6, '#ff4d2e');
        circ(g, h.fromX + (h.x - h.fromX) * pr, h.fromY + (h.y - h.fromY) * pr - Math.sin(pr * Math.PI) * 86, 9, '#ff7b33', 2.6);
      }
    }
    for (const e of engine.enemies) {
      if (e.type === 'furnace_hound' && e.state === 'telegraph') {
        const ex = e.x + Math.cos(e.lungeAngle) * 340, ey = e.y + Math.sin(e.lungeAngle) * 340;
        seg(g, e.x, e.y, ex, ey, 'rgba(255,86,48,0.34)', 24);
        seg(g, e.x, e.y, ex, ey, '#ffd452', 3, [11, 7]);
      }
    }
  }

  _drawBeams(g, engine) {
    for (const bm of engine.beams) {
      if (bm.telegraph > 0) { seg(g, bm.x1, bm.y1, bm.x2, bm.y2, 'rgba(255,198,72,0.35)', 14); seg(g, bm.x1, bm.y1, bm.x2, bm.y2, '#ffe066', 3, [10, 8]); }
      else this._beam(g, bm.x1, bm.y1, bm.x2, bm.y2, bm.width + 5);
    }
    const b = engine.boss;
    if (b && b.hp > 0 && b.beamState !== 'none') {
      for (let k = 0; k < b.beamCount; k++) {
        const a = b.beamAngle + (k * PI2) / b.beamCount, x2 = b.x + Math.cos(a) * 900, y2 = b.y + Math.sin(a) * 900;
        if (b.beamState === 'telegraph') { seg(g, b.x, b.y, x2, y2, 'rgba(232,72,42,0.24)', 22); seg(g, b.x, b.y, x2, y2, '#ffd85c', 3, [12, 8]); }
        else this._beam(g, b.x, b.y, x2, y2, 24);
      }
    }
  }

  _beam(g, x1, y1, x2, y2, w) {
    g.lineCap = 'round';
    for (const [c, lw] of [[INK, w + 6], ['#e64724', w], ['#ffd54f', w * 0.56], ['#fffdf2', w * 0.25]]) seg(g, x1, y1, x2, y2, c, lw);
  }

  _drawRings(g, engine) {
    for (const r of engine.rings) {
      g.save(); g.globalAlpha = Math.max(0, r.life / r.maxLife);
      circ(g, r.x, r.y, r.r, null, (r.thick || 4) + 3.5, INK); circ(g, r.x, r.y, r.r, null, r.thick || 4, r.color); g.restore();
    }
  }

  _drawIngots(g, engine) {
    for (const ig of engine.ingots) {
      g.save(); g.translate(ig.x, ig.y + Math.sin(engine.frame * 0.14 + ig.id) * 2.5);
      poly(g, [-12, 6, -8, -6, 8, -6, 12, 6], '#f5b832', 2.4);
      g.fillStyle = '#fff5bd'; g.fillRect(-6, -3.5, 12, 3.2); g.restore();
    }
  }

  _drawPlayer(g, engine) {
    const p = engine.player, m = engine.mods, gr = PLAYER_CFG.grazeRadius + m.grazeBonusPx;
    g.setLineDash([6, 6]); circ(g, p.x, p.y, gr, null, engine.grazeArcs.length ? 2.8 : 1.8, engine.grazeArcs.length ? 'rgba(107,229,255,0.95)' : 'rgba(247,212,112,0.4)'); g.setLineDash([]);
    if (p.amberWardReady) circ(g, p.x, p.y, 29, null, 2.5, 'rgba(255,208,72,0.78)');

    if (p.strikeActive > 0) {
      const arc = PLAYER_CFG.strikeArc + m.strikeArcBonus, s = p.strikeAngle - arc * 0.5, e = p.strikeAngle + arc * 0.5;
      g.save(); g.translate(p.x, p.y);
      g.beginPath(); g.arc(0, 0, PLAYER_CFG.strikeRange + 6, s, e); g.arc(0, 0, PLAYER_CFG.strikeRange - 26, e, s, true); g.closePath();
      g.fillStyle = p.parryWindow > 0 ? 'rgba(255,226,108,0.88)' : 'rgba(248,240,220,0.75)'; g.fill();
      g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
      g.strokeStyle = '#fffdf2'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, PLAYER_CFG.strikeRange - 2, s + 0.1, e - 0.1); g.stroke();
      g.restore();
    }

    if (p.scarf.length > 2) {
      g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); p.scarf.forEach((pt, i) => (i ? g.lineTo(pt.x, pt.y) : g.moveTo(pt.x, pt.y)));
      for (const [c, w] of [[INK, 15], [PALETTE.vermilion, 9.5], ['#ff9966', 2.6]]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
      g.restore();
    }

    const hA = p.strikeActive > 0 ? p.strikeAngle : p.aimAngle + 0.5, hD = p.strikeActive > 0 ? PLAYER_CFG.strikeRange - 6 : 42;
    const hx = p.x + Math.cos(hA) * hD, hy = p.y + Math.sin(hA) * hD;
    seg(g, p.x, p.y, hx, hy, INK, 6.5); seg(g, p.x, p.y, hx, hy, PALETTE.brass, 3, [6, 3]);
    g.save(); g.translate(hx, hy); g.rotate(hA);
    poly(g, [-10, -12, 13, -16, 17, 16, -10, 12], p.parryWindow > 0 ? '#ffe785' : PALETTE.brass, 3);
    g.fillStyle = '#fff9df'; g.fillRect(2, -9, 5, 18); g.restore();

    g.save(); g.translate(p.x, p.y);
    if (p.invulnFrames > 0 && Math.floor(engine.frame / 3) % 2 === 0 && engine.hitStop === 0) g.globalAlpha = 0.65;
    g.fillStyle = 'rgba(8,12,20,0.52)'; g.beginPath(); g.ellipse(0, 20, 24, 9.5, 0, 0, PI2); g.fill();
    g.rotate(p.aimAngle);
    // Bold 3/4 bell-automaton silhouette: vermilion pauldrons + ivory mantle + horned bronze bell-helm
    circ(g, -3, -17, 9.5, PALETTE.vermilion, 2.8); circ(g, -3, 17, 9.5, PALETTE.vermilion, 2.8);
    circ(g, -2, -17, 4.5, PALETTE.brass, 1.8); circ(g, -2, 17, 4.5, PALETTE.brass, 1.8);
    circ(g, 0, 0, 21, PALETTE.ivory, 3.2);
    poly(g, [14, -12, 22, 0, 14, 12, -10, 13, -15, 0, -10, -13], PALETTE.ivory, 2.6);
    circ(g, -1, 0, 13.5, PALETTE.vermilion, 2.6);
    poly(g, [-5, -12, -17, -20, -1, -15], PALETTE.brass, 2.8); poly(g, [-5, 12, -17, 20, -1, 15], PALETTE.brass, 2.8);
    circ(g, 3, 0, 13.5, PALETTE.brass, 3);
    // Brass helm crest + twin blazing ember visor slits
    g.fillStyle = '#fff5bd'; g.fillRect(-5, -2.2, 10, 4.4);
    g.fillStyle = INK; g.fillRect(7, -8.5, 7.5, 17);
    g.fillStyle = '#fff299'; g.fillRect(9, -6.5, 4.2, 5.2); g.fillRect(9, 1.3, 4.2, 5.2);
    g.restore();
  }

  _drawEnemy(g, e, frame) {
    g.save(); g.translate(e.x, e.y); g.scale(1.24, 1.24);
    g.fillStyle = 'rgba(8,12,20,0.44)'; g.beginPath(); g.ellipse(0, e.radius * 0.66, e.radius * 0.9, e.radius * 0.4, 0, 0, PI2); g.fill();
    const fl = e.flash > 0; g.strokeStyle = INK; g.lineWidth = 2.5;

    if (e.type === 'slag_beetle') {
      g.rotate(e.angle); g.fillStyle = fl ? '#fff8d6' : '#d6742e';
      g.beginPath(); g.ellipse(0, 0, 17, 13, 0, 0, PI2); g.fill(); g.stroke();
      seg(g, -12, 0, 14, 0, INK, 2.4); circ(g, 10, 0, 5.5, '#ffd452', 2.1);
    } else if (e.type === 'quench_wisp') {
      g.translate(0, Math.sin(frame * 0.14 + e.id) * 3); g.fillStyle = fl ? '#fff' : '#59b5ff';
      g.beginPath(); g.moveTo(0, -18); g.bezierCurveTo(15, -4, 15, 14, 0, 15); g.bezierCurveTo(-15, 14, -15, -4, 0, -18); g.fill(); g.stroke();
      g.fillStyle = '#f8f0dc'; g.beginPath(); g.ellipse(0, 2, 8.5, 6.5, 0, 0, PI2); g.fill(); g.stroke();
      circ(g, -3, 2, 1.9, INK, 0); circ(g, 3, 2, 1.9, INK, 0);
    } else if (e.type === 'cinder_mortar') {
      seg(g, -17, 16, 0, 2, INK, 4.5); seg(g, 17, 16, 0, 2, INK, 4.5);
      poly(g, [-13, 10, -17, -14, 17, -14, 13, 10], fl ? '#fff7d6' : '#657a94', 2.5);
      g.fillStyle = PALETTE.brass; g.fillRect(-16, -4, 32, 6); g.strokeRect(-16, -4, 32, 6);
      g.fillStyle = '#e6582e'; g.beginPath(); g.ellipse(0, -14, 15, 6.5, 0, 0, PI2); g.fill(); g.stroke();
      g.fillStyle = '#ffe57a'; g.beginPath(); g.ellipse(0, -14, 7.5, 3.5, 0, 0, PI2); g.fill();
    } else if (e.type === 'spindle_turret') {
      g.rotate(e.spin); const pts = [];
      for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, r = i % 2 ? 16 : 24; pts.push(Math.cos(a) * r, Math.sin(a) * r); }
      poly(g, pts, fl ? '#fff8d6' : '#e0a234', 2.5);
      circ(g, 0, 0, 12, '#2d3b4e', 2.2); circ(g, 0, 0, 8.5, '#3ec4b4', 2.1); circ(g, -2, -2, 3.2, '#fff9df', 0);
    } else if (e.type === 'anvil_crusher') {
      g.rotate(e.angle * 0.18);
      poly(g, [-24, -17, 24, -17, 28, 7, 17, 23, -17, 23, -28, 7], fl ? '#fff8d6' : '#58667c', 2.6);
      if (!e.armorCracked) {
        rrect(g, -21, -9, 42, 18, 4, '#f5be42', 2.4);
        g.fillStyle = INK; g.font = '900 10.5px "Trebuchet MS", sans-serif'; g.textAlign = 'center'; g.fillText('ARMOR', 0, 4);
      } else circ(g, 0, 0, 10, '#ff6b3d', 2.4);
    } else if (e.type === 'bellows_twin') {
      rrect(g, -24, -11, 48, 22, 6, PALETTE.brass, 2.5);
      g.fillStyle = '#b5781c'; g.fillRect(-18, -9, 5, 18); g.fillRect(13, -9, 5, 18);
      circ(g, 0, 0, 17, fl ? '#fff7d6' : '#d6423a', 2.6); circ(g, 0, 0, 8.5, '#ffe573', 2.1);
    } else if (e.type === 'crucible_splitter') {
      g.rotate(e.spin * 0.4); const pts = [];
      for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; pts.push(Math.cos(a) * 21, Math.sin(a) * 21); }
      poly(g, pts, fl ? '#fff8d6' : '#eb722c', 2.6);
      seg(g, -4, -15, 3, 0, '#fff5b8', 3); seg(g, 3, 0, -3, 15, '#fff5b8', 3);
    } else if (e.type === 'furnace_hound') {
      g.rotate(e.state === 'telegraph' || e.state === 'lunge' ? e.lungeAngle : e.angle);
      poly(g, [26, 0, 10, -16, -4, -11, -21, -15, -14, 0, -21, 15, -4, 11, 10, 16], fl ? '#fff8d6' : '#85526d', 2.5);
      poly(g, [12, -9, -10, -6, -10, 6, 12, 9], '#f0a630', 2.1);
      circ(g, 11, -5, 3.8, '#fff299', 1.8); circ(g, 11, 5, 3.8, '#fff299', 1.8);
    }

    if (e.hp < e.maxHp) {
      g.restore(); g.save(); const bw = 38;
      g.fillStyle = INK; g.fillRect(e.x - bw / 2 - 1, e.y - e.radius * 1.25 - 12, bw + 2, 6);
      g.fillStyle = '#e85227'; g.fillRect(e.x - bw / 2, e.y - e.radius * 1.25 - 11, bw * Math.max(0, e.hp / e.maxHp), 4);
    }
    g.restore();
  }

  _drawBoss(g, b, frame) {
    g.save(); g.translate(b.x, b.y); g.scale(1.38, 1.38);
    const fl = b.flash > 0, cr = b.crackedFrames > 0;
    g.fillStyle = 'rgba(8,12,20,0.52)'; g.beginPath(); g.ellipse(0, b.radius + 10, b.radius * 1.5, 22, 0, 0, PI2); g.fill();

    for (const s of [-1, 1]) {
      g.save(); g.translate(s * 60, 4); g.rotate(Math.sin(frame * 0.08 + (s > 0 ? 0 : Math.PI)) * 0.24 + b.armSwing * s);
      rrect(g, -15, -18, 30, 16, 5, '#f4ead2', 2.6);
      rrect(g, -14, -4, 28, 38, 5, '#9c5a32', 2.6);
      circ(g, 0, 4, 8, '#ffad38', 2.2);
      rrect(g, -25, 24, 50, 32, 7, fl ? '#fff6d1' : '#c47533', 2.6);
      g.fillStyle = '#f2c14e'; g.fillRect(-21, 29, 42, 9); g.strokeRect(-21, 29, 42, 9);
      g.fillStyle = '#ff6b2e'; g.fillRect(-16, 44, 32, 6); g.strokeRect(-16, 44, 32, 6);
      g.restore();
    }

    for (const sx of [-30, 30]) {
      rrect(g, sx - 11, -64, 22, 28, 3, '#7d4b32', 2.6);
      g.fillStyle = '#f2b840'; g.fillRect(sx - 10, -68, 20, 6); g.strokeRect(sx - 10, -68, 20, 6);
      const sw = Math.sin(frame * 0.07 + sx) * 4;
      circ(g, sx + sw, -77, 7, 'rgba(248,240,220,0.72)', 1.8);
      circ(g, sx + sw * 1.6 + (sx > 0 ? 5 : -5), -88, 5.2, 'rgba(248,240,220,0.48)', 1.5);
    }

    const col = fl ? '#fff7d6' : b.bossId === 'great_crucible' ? '#c98828' : b.bossId === 'twin_colossus' ? '#b83c34' : '#8f5230';
    poly(g, [-50, -40, 50, -40, 60, 16, 40, 50, -40, 50, -60, 16], col, 3);
    rrect(g, -52, -12, 12, 34, 4, '#f5ecd4', 2.4); rrect(g, 40, -12, 12, 34, 4, '#f5ecd4', 2.4);
    poly(g, [-60, -22, -28, -48, 28, -48, 60, -22, 46, -13, -46, -13], '#f0ba42', 2.8);

    rrect(g, -34, 34, 68, 14, 4, '#241418', 2.4);
    g.fillStyle = '#ff6a2e'; g.fillRect(-30, 37, 60, 8);
    for (let tx = -20; tx <= 20; tx += 10) seg(g, tx, 34, tx, 48, INK, 2);

    g.fillStyle = INK; g.fillRect(-33, -26, 22, 11); g.fillRect(11, -26, 22, 11);
    g.fillStyle = b.phase >= 2 ? '#fff07a' : '#ff7b33'; g.fillRect(-29, -24, 14, 7); g.fillRect(15, -24, 14, 7);

    g.save(); g.translate(0, 11); g.rotate(b.coreRot);
    circ(g, 0, 0, 23, cr ? '#fffdf2' : '#ff5e26', 2.8);
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; circ(g, Math.cos(a) * 14, Math.sin(a) * 14, 4, '#ffe066', 0); }
    circ(g, 0, 0, 10, '#fffdf2', 2.2); g.restore();

    if (b.bossId === 'great_crucible' || b.phase === 3) {
      for (const cl of b.clappers) circ(g, Math.cos(cl.angle) * cl.dist, Math.sin(cl.angle) * cl.dist * 0.72, 11, '#ffd254', 2.4);
    }
    g.restore();
  }

  _drawBullets(g, engine) {
    for (const b of engine.bullets) {
      g.save();
      if (b.friendly) {
        const a = Math.atan2(b.vy, b.vx), tx = b.x - Math.cos(a) * 76, ty = b.y - Math.sin(a) * 76;
        g.lineCap = 'round';
        for (const [c, w] of [[INK, 22], ['#ffd54f', 14], ['#fffdf2', 7]]) seg(g, tx, ty, b.x, b.y, c, w);
        g.translate(b.x, b.y); g.rotate(a);
        poly(g, [19, 0, -5, -12, -12, 0, -5, 12], '#fffdf2', 2.8);
      } else if (b.kind === 'needle') {
        g.translate(b.x, b.y); g.rotate(Math.atan2(b.vy, b.vx));
        poly(g, [13, 0, -9, -6.5, -5, 0, -9, 6.5], b.color, 2.6);
      } else {
        circ(g, b.x, b.y, b.radius, b.color, 2.6);
        circ(g, b.x - b.radius * 0.22, b.y - b.radius * 0.22, b.radius * 0.44, b.core, 0);
      }
      g.restore();
    }
  }

  _drawGrazeArcs(g, engine) {
    for (const a of engine.grazeArcs) {
      g.save(); g.globalAlpha = a.life / a.maxLife; g.lineJoin = 'round'; g.lineCap = 'round';
      const rawDx = a.x2 - a.x1, rawDy = a.y2 - a.y1, len = Math.hypot(rawDx, rawDy) || 1;
      // Start cleanly at the outer rim of the hero (r = 22px) so cyan arcs never cross the helmet!
      const off = Math.min(22, len * 0.4);
      const sx = a.x1 + (rawDx / len) * off, sy = a.y1 + (rawDy / len) * off;
      const dx = a.x2 - sx, dy = a.y2 - sy, nx = -dy * 0.25, ny = dx * 0.25;
      g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + dx * 0.36 + nx, sy + dy * 0.36 + ny);
      g.lineTo(sx + dx * 0.68 - nx * 0.8, sy + dy * 0.68 - ny * 0.8); g.lineTo(a.x2, a.y2);
      for (const [c, w] of [[INK, 6.2], ['#6be5ff', 3.4], ['#fff7b8', 1.5]]) { g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
      g.restore();
    }
  }

  _drawStarbursts(g, engine) {
    for (const sb of engine.starbursts) {
      const t = sb.life / sb.maxLife, r = sb.radius * (1.16 - t * 0.26);
      g.save(); g.translate(sb.x, sb.y); g.rotate(sb.rot); g.globalAlpha = Math.min(1, t * 1.45);
      for (let i = 0; i < 10; i++) { const a = (i * PI2) / 10; seg(g, Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, Math.cos(a) * r * 1.4, Math.sin(a) * r * 1.4, '#fff5cc', 2.4); }
      const pts = [];
      for (let i = 0; i < sb.spikes * 2; i++) { const a = (i * Math.PI) / sb.spikes, rad = i % 2 ? r * 0.44 : r; pts.push(Math.cos(a) * rad, Math.sin(a) * rad); }
      poly(g, pts, sb.color, 3.2); circ(g, 0, 0, r * 0.34, '#fffdf2', 0);
      g.restore();
    }
  }

  _drawPopups(g, engine) {
    for (const pp of engine.popups) {
      g.save(); g.globalAlpha = Math.min(1, (pp.life / pp.maxLife) * 1.8); g.textAlign = 'center';
      inkText(g, pp.text, pp.x, pp.y, `900 ${Math.round(18 * pp.scale)}px Georgia, serif`, pp.color, 5.5);
      if (pp.sub) inkText(g, pp.sub, pp.x, pp.y + 19, `900 ${Math.round(13 * pp.scale)}px "Trebuchet MS", sans-serif`, '#fffaf0', 4.5);
      g.restore();
    }
  }

  _drawBanner(g, engine) {
    const bn = engine.banner; if (!bn) return;
    g.save(); g.globalAlpha = Math.min(1, bn.life / 18); g.textAlign = 'center';
    const x = bn.x ?? ARENA.cx, y = bn.y ?? (engine.boss ? 186 : 148);
    const grd = g.createLinearGradient(0, y - 34, 0, y + 6);
    grd.addColorStop(0, '#fff4a8'); grd.addColorStop(0.55, bn.color || '#ffd85c'); grd.addColorStop(1, '#ed6126');
    inkText(g, bn.text, x, y, '900 42px Georgia, serif', grd, 8);
    if (bn.sub) inkText(g, bn.sub, x, y + 27, '900 17px "Trebuchet MS", sans-serif', '#fff9e6', 5);
    g.restore();
  }

  captureKillCam(engine, cause) {
    if (!this.killCamCanvas) return;
    const kc = this.killCamCanvas, g = kc.getContext('2d'), w = kc.width, h = kc.height;
    const srcW = 360, srcH = Math.round(srcW * (h / w));
    const fx = cause.px * 0.68 + (cause.hx ?? cause.px) * 0.32, fy = cause.py * 0.72 + (cause.hy ?? cause.py) * 0.28 + 12;
    const sx = Math.max(ARENA.x - 8, Math.min(ARENA.right + 8 - srcW, fx - srcW * 0.5));
    const sy = Math.max(ARENA.y - 8, Math.min(ARENA.bottom + 8 - srcH, fy - srcH * 0.45));

    g.clearRect(0, 0, w, h); g.drawImage(this.canvas, sx, sy, srcW, srcH, 0, 0, w, h);
    g.fillStyle = 'rgba(12,18,30,0.14)'; g.fillRect(0, 0, w, h);

    const mx = (x) => ((x - sx) / srcW) * w, my = (y) => ((y - sy) / srcH) * h;
    const px = mx(cause.px), py = my(cause.py), hx = mx(cause.hx ?? cause.px), hy = my(cause.hy ?? cause.py);
    const bx = (px + hx) * 0.5, by = (py + hy) * 0.5;

    g.save();
    seg(g, hx, hy, px, py, '#ffd85c', 2.2, [6, 4]);
    circ(g, px, py, 24, null, 5.5, INK); circ(g, px, py, 24, null, 3, '#ff3b3b');

    const tag = (tx, ty, txt, bg, col, toX, toY) => {
      seg(g, tx, ty + 9, toX, toY, col, 2);
      g.font = 'bold 10px "Courier New", monospace';
      const tw = g.measureText(txt).width + 12, rx = Math.max(6, Math.min(w - tw - 6, tx - tw * 0.5));
      g.fillStyle = bg; g.fillRect(rx, ty, tw, 17); g.strokeStyle = col; g.lineWidth = 1.5; g.strokeRect(rx, ty, tw, 17);
      g.fillStyle = '#fffaf0'; g.textAlign = 'center'; g.fillText(txt, rx + tw * 0.5, ty + 12);
    };
    const m = (cause.timingNote || '').match(/(\d+f)/);
    const youTxt = m ? `YOU · ${m[1]} LATE` : 'YOU · IMPACT';
    const srcTxt = (cause.sourceName || 'THREAT').includes('KILNMASTER') ? 'KILNMASTER BEAM' : (cause.sourceName || 'LETHAL HIT').replace(/^THE\s+/, '').slice(0, 16);
    tag(Math.min(w - 64, px + 56), Math.max(8, py - 54), youTxt, '#9e1f24', '#ffd85c', px + 14, py - 18);
    tag(Math.max(76, bx - 48), Math.min(h - 48, by + 34), srcTxt, '#1b2638', '#ff8c42', bx, by + 4);

    g.fillStyle = 'rgba(20,24,34,0.92)'; g.strokeStyle = '#ff594d'; g.lineWidth = 1.6;
    g.fillRect(8, h - 24, w - 16, 18); g.strokeRect(8, h - 24, w - 16, 18);
    g.fillStyle = '#ffe066'; g.font = 'bold 10.5px "Courier New", monospace'; g.textAlign = 'left';
    g.fillText(`FATAL HITBOX · ${cause.timingNote.slice(0, 42)}`, 14, h - 11);
    g.restore();
  }
}
