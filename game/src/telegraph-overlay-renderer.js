// Diegetic canvas telegraphs split cleanly into ground-layer lasers/reticles and topmost overlay intent/parry tags.

export function drawGroundTelegraphs(ctx, telegraphs) {
  for (const t of telegraphs) {
    ctx.save();
    if (t.kind === 'aim_laser') {
      ctx.strokeStyle = `rgba(255, 62, 68, ${0.42 + t.urgency * 0.45})`;
      ctx.lineWidth = 2.4; ctx.setLineDash([10, 7]);
      ctx.beginPath(); ctx.moveTo(t.x1, t.y1); ctx.lineTo(t.x2, t.y2); ctx.stroke();
      ctx.setLineDash([]);
    } else if (t.kind === 'mortar_reticle') {
      ctx.fillStyle = `rgba(255, 76, 44, ${0.14 + t.progress * 0.22})`;
      ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ff5e3a'; ctx.lineWidth = 2.4; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = '#ffe073'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(t.x, t.y, Math.max(6, t.r * (1 - t.progress)), 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawOverlayTelegraphs(ctx, telegraphs, frame) {
  for (const t of telegraphs) {
    ctx.save();
    if (t.kind === 'parry_ring') {
      const pulse = 1 + Math.sin(frame * 0.35) * 0.08;
      ctx.strokeStyle = t.inWindow ? '#ffe87c' : 'rgba(255, 216, 107, 0.58)';
      ctx.lineWidth = t.inWindow ? 3.2 : 2;
      ctx.beginPath(); ctx.arc(t.x, t.y, t.r * pulse, 0, Math.PI * 2); ctx.stroke();
      if (t.label) {
        ctx.fillStyle = 'rgba(10, 13, 22, 0.94)';
        ctx.beginPath(); ctx.roundRect(t.x - 30, t.y - t.r - 22, 60, 17, 4); ctx.fill();
        ctx.strokeStyle = '#ffd86b'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = '#ffe87c'; ctx.font = '900 10.5px system-ui, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(t.label, t.x, t.y - t.r - 10);
      }
    } else if (t.kind === 'boss_intent') {
      const text = `${t.label} · ${t.seconds}s`;
      ctx.font = '900 12px system-ui, sans-serif';
      const tw = ctx.measureText(text).width + 24;
      ctx.fillStyle = 'rgba(10, 13, 22, 0.94)';
      ctx.strokeStyle = t.parryable ? '#ffd86b' : '#ff5244'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(t.x - tw * 0.5, t.y - 12, tw, 24, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = t.parryable ? '#ffe87c' : '#ff9885'; ctx.textAlign = 'center';
      ctx.fillText(text, t.x, t.y + 4);
    }
    ctx.restore();
  }
}
