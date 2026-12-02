// Shared 2D canvas drawing primitives for concise, crisp multi-layer procedural illustration.
export const TAU = Math.PI * 2;
export function radGrad(ctx, x0, y0, r0, r1, stops) { const g = ctx.createRadialGradient(x0, y0, r0, x0, y0, r1); for (const [o, c] of stops) g.addColorStop(o, c); return g; }
export function linGrad(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); for (const [o, c] of stops) g.addColorStop(o, c); return g; }
export function disc(ctx, x, y, r, fill, stroke, lw) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { if (lw) ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); } }
export function poly(ctx, pts, fill, stroke, lw) { ctx.beginPath(); for (let i = 0; i < pts.length; i += 2) i ? ctx.lineTo(pts[i], pts[i + 1]) : ctx.moveTo(pts[i], pts[i + 1]); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { if (lw) ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); } }
export function seg(ctx, x1, y1, x2, y2, stroke, lw) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); if (lw) ctx.lineWidth = lw; if (stroke) ctx.strokeStyle = stroke; ctx.stroke(); }
export function rrect(ctx, x, y, w, h, r, fill, stroke, lw) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { if (lw) ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); } }
