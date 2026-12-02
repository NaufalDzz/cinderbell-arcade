// Diegetic floor-scorched incandescent lance lanes, mortar target runes, and golden double-crescent parry rings.
export function drawGroundTelegraphs(ctx, telegraphs, frame = 0) {
  for (const t of telegraphs) {
    ctx.save();
    if (t.kind === 'aim_laser') {
      const dx = t.x2 - t.x1, dy = t.y2 - t.y1, len = Math.max(1, Math.hypot(dx, dy)), boss = t.isBoss || len > 250, w = boss ? 44 : 18;
      ctx.translate(t.x1, t.y1); ctx.rotate(Math.atan2(dy, dx));
      const lg = ctx.createLinearGradient(0, -w * 0.5, 0, w * 0.5);
      if (boss) {
        // Fiery floor-scorched incandescent danger corridor (not schematic arrows!).
        lg.addColorStop(0, 'rgba(255,90,24,0)'); lg.addColorStop(0.22, 'rgba(255,102,28,.28)');
        lg.addColorStop(0.5, 'rgba(255,246,192,.58)'); lg.addColorStop(0.78, 'rgba(255,102,28,.28)'); lg.addColorStop(1, 'rgba(255,90,24,0)');
        ctx.fillStyle = lg; ctx.fillRect(0, -w * 0.5, len, w);
        ctx.strokeStyle = 'rgba(255,212,88,.55)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(0, -w * 0.34); ctx.lineTo(len, -w * 0.34); ctx.moveTo(0, w * 0.34); ctx.lineTo(len, w * 0.34); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,252,226,.85)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke();
      } else {
        lg.addColorStop(0, 'rgba(255,58,64,0)'); lg.addColorStop(0.5, `rgba(255,66,58,${0.24 + t.urgency * 0.24})`); lg.addColorStop(1, 'rgba(255,58,64,0)');
        ctx.fillStyle = lg; ctx.fillRect(0, -w * 0.5, len, w);
        ctx.strokeStyle = 'rgba(255,112,88,.72)'; ctx.lineWidth = 1.8; ctx.setLineDash([10, 7]);
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len, 0); ctx.stroke(); ctx.setLineDash([]);
      }
    } else if (t.kind === 'mortar_reticle') {
      ctx.fillStyle = `rgba(255,74,40,${0.14 + t.progress * 0.22})`; ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ff6238'; ctx.lineWidth = 2.4; ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#ffe57a'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(t.x, t.y, Math.max(6, t.r * (1 - t.progress)), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawOverlayTelegraphs(ctx, telegraphs, frame) {
  for (const t of telegraphs) {
    if (t.kind !== 'parry_ring') continue;
    const rad = t.r * (1 + Math.sin(frame * 0.32) * 0.08);
    ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(frame * 0.06);
    ctx.strokeStyle = t.inWindow ? '#fff3a8' : 'rgba(255,216,107,.65)'; ctx.lineWidth = t.inWindow ? 3.2 : 2;
    ctx.beginPath(); ctx.arc(0, 0, rad, -0.9, 0.9); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, rad, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
    if (t.inWindow) { ctx.strokeStyle = '#42e0d2'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, 0, rad + 6, 1.2, Math.PI - 1.2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, rad + 6, Math.PI + 1.2, Math.PI * 2 - 1.2); ctx.stroke(); }
    ctx.restore();
  }
}
