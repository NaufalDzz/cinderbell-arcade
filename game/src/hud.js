// Syncs engine state to parchment HUD strips, side cards, Boss plate, Wager modal & Game Over dashboard.

import { BOSS_SPECS, ENEMY_SPECS, PLAYER_CFG, scoreRank, WAVES } from './constants.js';
import { enemyIconSvg, RELIC_BY_ID, relicIconSvg } from './relics.js';

function wagerCrestSvg(id) {
  if (id === 'safe') return '<svg viewBox="0 0 28 28" width="26" height="26"><path d="M14 3l9 3.5V14c0 5.5-3.8 9-9 11-5.2-2-9-5.5-9-11V6.5z" fill="#2b8c4e" stroke="#161820" stroke-width="2"/><path d="M10 14l3 3 5.5-6" fill="none" stroke="#fffaf0" stroke-width="2.6" stroke-linecap="round"/></svg>';
  if (id === 'stoke') return '<svg viewBox="0 0 28 28" width="26" height="26"><path d="M14 2c4 5 8 8.5 8 14a8 8 0 1 1-16 0c0-4 2.5-7 4.5-10 0 2.5 1.5 4 3.5 4 0-3-.8-5.5 0-8z" fill="#e88324" stroke="#161820" stroke-width="2"/><circle cx="14" cy="18" r="3.5" fill="#ffe47a"/></svg>';
  return '<svg viewBox="0 0 28 28" width="26" height="26"><path d="M14 4c-4.5 0-7.5 3.5-7.5 8.5V19l-2.5 2.5h20L21.5 19v-6.5C21.5 7.5 18.5 4 14 4z" fill="#c42b2f" stroke="#161820" stroke-width="2"/><path d="M10 12h8M14 9v7" stroke="#ffd85c" stroke-width="2.2" stroke-linecap="round"/><circle cx="14" cy="24" r="2.3" fill="#161820"/></svg>';
}

export class FoundryHud {
  constructor(cb) {
    this.cb = cb;
    this.$ = (id) => document.getElementById(id);
    this._lastRelicKey = ''; this._lastThreatKey = ''; this._lastState = '';
    this._bindButtons();
  }

  _bindButtons() {
    const on = (id, fn) => this.$(id)?.addEventListener('click', fn);
    on('btn-play', () => this.cb.onStart());
    on('btn-resume', () => this.cb.onPause());
    on('btn-pause', () => this.cb.onPause());
    on('btn-mute', () => this.cb.onMute());
    on('btn-restart', () => this.cb.onRestart());
    on('btn-pause-restart', () => this.cb.onRestart());
    on('btn-go-restart', () => this.cb.onRestart());
    on('btn-save-initials', () => this.cb.onSaveInitials(this.$('initials-input')?.value || 'NFD'));
  }

  sync(engine) {
    const p = engine.player;
    this.$('hud-wave').textContent = engine.wave <= 10 ? `WAVE ${engine.wave}/10` : `OVERDRIVE ${engine.wave}`;
    this.$('hud-sub').textContent = `${engine.waveTitle} · Wager ×${(engine.wager?.mult || 1).toFixed(1)}`;
    this.$('hud-hearts').textContent = '♥'.repeat(Math.max(0, p.lives)) + '♡'.repeat(Math.max(0, p.maxLives - p.lives));
    this.$('hud-credits').textContent = `CREDITS 0${p.credits}`;
    this.$('hud-chain').textContent = `×${p.chain}`;

    const rem = engine.enemies.length + (engine.boss && engine.boss.hp > 0 ? 1 : 0);
    const pct = Math.max(0, Math.min(100, ((Math.max(1, engine.waveTotalFoes) - rem) / Math.max(1, engine.waveTotalFoes)) * 100));
    this.$('hud-wave-bar').style.width = `${pct.toFixed(1)}%`;
    this.$('hud-wave-rem').textContent = engine.boss ? `${engine.boss.name} + ${engine.enemies.length} escorts` : `${rem} foe${rem === 1 ? '' : 's'} remaining`;
    this.$('hud-risk-badge').textContent = `×${p.risk.toFixed(1)}`;
    this.$('hud-score').textContent = engine.score.toLocaleString('en-US');
    this.$('hud-best').textContent = engine.bestScore().toLocaleString('en-US');

    const bossEl = this.$('hud-boss');
    if (engine.boss && engine.boss.hp > 0) {
      bossEl.classList.remove('hidden');
      this.$('boss-name').textContent = engine.boss.name;
      this.$('boss-hp-fill').style.width = `${((engine.boss.hp / engine.boss.maxHp) * 100).toFixed(1)}%`;
      this.$('boss-phase').textContent = `PHASE ${engine.boss.phase}/3 · ${engine.boss.phases[engine.boss.phase - 1] || 'OVERDRIVE'}`;
      this.$('boss-desc').textContent = engine.boss.weakTip;
    } else bossEl.classList.add('hidden');

    const sR = p.strikeCooldown <= 0 ? 100 : Math.max(0, 100 - (p.strikeCooldown / PLAYER_CFG.strikeCooldownFrames) * 100);
    this.$('ab-strike-fill').style.width = `${sR.toFixed(0)}%`;
    this.$('ab-strike').classList.toggle('active', p.parryWindow > 0);
    const mp = engine.mods.maxDashPips;
    this.$('dash-pips').textContent = '●'.repeat(p.dashPips) + '○'.repeat(Math.max(0, mp - p.dashPips));
    const dF = p.dashPips >= mp ? 100 : Math.max(0, 100 - (p.dashRechargeTimer / (PLAYER_CFG.dashCooldownFrames * engine.mods.dashCdScale)) * 100);
    this.$('ab-dash-fill').style.width = `${dF.toFixed(0)}%`;
    const bp = Math.round(p.bellMeter);
    this.$('ab-bell-fill').style.width = `${bp}%`;
    this.$('ab-bell').classList.toggle('ready', bp >= 100);
    this.$('bell-pct').textContent = bp >= 100 ? 'READY!' : `${bp}%`;
    this.$('dock-risk').textContent = `×${p.risk.toFixed(1)}`;
    this.$('dock-risk-fill').style.width = `${Math.min(100, (p.risk / PLAYER_CFG.maxRisk) * 100).toFixed(0)}%`;
    this.$('btn-mute').innerHTML = `<span class="kc">M</span> ${engine.audio.muted ? 'MUTED' : 'SOUND'}`;

    const rk = engine.heldRelics.join(',');
    if (rk !== this._lastRelicKey) {
      this._lastRelicKey = rk;
      this.$('relic-count').textContent = `${engine.heldRelics.length}/12`;
      const list = this.$('relic-list');
      if (!engine.heldRelics.length) list.innerHTML = '<div class="ehint">Clear Wave 1 to forge your first Relic.</div>';
      else {
        const rows = engine.heldRelics.slice(0, 7).map((id) => {
          const r = RELIC_BY_ID[id]; if (!r) return '';
          return `<div class="irow"><div class="hico">${relicIconSvg(r)}</div><div class="ibody"><div class="iname">${r.name}</div><div class="isub">${r.short}</div></div></div>`;
        });
        if (engine.heldRelics.length > 7) rows.push(`<div class="ehint">+${engine.heldRelics.length - 7} more forged</div>`);
        list.innerHTML = rows.join('');
      }
    }

    this.$('vow-wager').textContent = `${engine.wager?.name?.split(' ')[0] || 'SAFE'} ×${(engine.wager?.mult || 1).toFixed(1)}`;
    const vows = [
      { l: 'Parry ×10', d: p.parries >= 10, v: `${p.parries}/10` },
      { l: 'Risk ×4.0+', d: p.peakRisk >= 4.0, v: `×${p.peakRisk.toFixed(1)}` },
      { l: 'No-Hit Wave', d: p.waveHitsTaken === 0, f: p.waveHitsTaken > 0, v: p.waveHitsTaken === 0 ? 'CLEAN' : `-${p.waveHitsTaken}♥` },
      { l: 'Toll Great Bell', d: p.tollsUsed > 0, v: p.tollsUsed > 0 ? 'RUNG' : `${bp}%` },
    ];
    this.$('vow-list').innerHTML = vows.map((v) => `<div class="vrow"><span class="vbox ${v.f ? 'fail' : v.d ? 'done' : ''}">${v.f ? '✕' : v.d ? '✓' : ''}</span><span class="vtxt">${v.l}</span><span class="vval ${v.f ? 'warn' : ''}">${v.v}</span></div>`).join('');

    const cnt = new Map();
    for (const e of engine.enemies) cnt.set(e.type, (cnt.get(e.type) || 0) + 1);
    const tk = `${engine.wave}|${[...cnt].map(([k, v]) => `${k}:${v}`).join(',')}|${engine.boss?.bossId || ''}`;
    if (tk !== this._lastThreatKey) {
      this._lastThreatKey = tk;
      this.$('threats-badge').textContent = `THREATS · WAVE ${engine.wave}`;
      const rows = [...cnt].map(([t, c]) => {
        const sp = ENEMY_SPECS[t];
        return sp ? `<div class="irow"><div class="hico">${enemyIconSvg(sp)}</div><div class="ibody"><div class="iname">${sp.name}<span class="icnt">×${c}</span></div><div class="isub">${sp.tip}</div></div></div>` : '';
      });
      if (engine.boss && engine.boss.hp > 0) rows.unshift(`<div class="irow"><div class="hico">${enemyIconSvg(ENEMY_SPECS.anvil_crusher)}</div><div class="ibody"><div class="iname">${engine.boss.name}</div><div class="isub">Parry orbs ×2.5 · Dash beams</div></div></div>`);
      this.$('threat-list').innerHTML = rows.length ? rows.join('') : '<div class="ehint">Arena clear!</div>';
    }

    if (engine.state !== this._lastState) {
      this._lastState = engine.state;
      const modalOn = engine.state !== 'playing';
      this.$('stage').classList.toggle('modal-open', modalOn);
      this.$('modal-title').classList.toggle('hidden', engine.state !== 'title');
      this.$('modal-wager').classList.toggle('hidden', engine.state !== 'wager');
      this.$('modal-pause').classList.toggle('hidden', engine.state !== 'paused');
      this.$('modal-gameover').classList.toggle('hidden', engine.state !== 'gameover');
      if (engine.state === 'wager') this.renderWagerModal(engine);
      if (engine.state === 'gameover') this.renderGameOver(engine);
    }
  }

  renderWagerModal(engine) {
    const s = engine.wagerSummary || { clearedWave: engine.wave, waveScoreGain: 0, clearBonus: 0, flawless: true, peakRisk: 1 };
    this.$('wager-clear-title').textContent = `WAVE ${s.clearedWave} CLEARED · ${s.flawless ? 'FLAWLESS TEMPER BONUS!' : 'FOUNDRY TEMPERING'}`;
    this.$('wager-breakdown').innerHTML = `
      <div class="wbchip"><span>WAVE SCORE</span><strong>+${s.waveScoreGain.toLocaleString()}</strong></div>
      <div class="wbchip"><span>CLEAR BONUS</span><strong>+${s.clearBonus.toLocaleString()}</strong></div>
      <div class="wbchip"><span>PEAK RISK</span><strong>×${s.peakRisk.toFixed(1)}</strong></div>`;

    // Next Wave / Boss preview strip
    const nextWaveNum = s.clearedWave + 1;
    const nextDef = WAVES[(nextWaveNum - 1) % WAVES.length];
    const bossSpec = nextDef.boss ? BOSS_SPECS[nextDef.boss] : null;
    this.$('wager-next-bar').innerHTML = bossSpec
      ? `<div><span class="wntag">NEXT UP · BOSS WAVE ${nextWaveNum}</span><strong>${bossSpec.name}</strong> — ${nextDef.title}</div><span class="wntip">${bossSpec.weakTip}</span>`
      : `<div><span class="wntag">NEXT UP · WAVE ${nextWaveNum}</span><strong>${nextDef.title}</strong></div><span class="wntip">Higher wager boosts every Parry, Graze &amp; Gold Ingot!</span>`;

    const baseEst = Math.round((bossSpec ? 48000 : 32000) * Math.max(1, s.peakRisk * 0.35));
    const wrap = this.$('wager-cards');
    wrap.innerHTML = '';
    engine.wagerChoices.forEach((ch, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = `wcard ${ch.tier}`;
      const estK = Math.round((baseEst * ch.mult) / 1000);
      const proj = ch.cursedOneHp ? `EST. +${estK}k SCORE · 1-HP RISK!` : `EST. +${estK}k NEXT-WAVE SCORE`;
      const gMeta = ch.id === 'safe'
        ? { cls: 'wgp-low', haz: '●○○ LOW', rew: '★☆☆ SAFE' }
        : ch.id === 'stoke'
          ? { cls: 'wgp-hi', haz: '●●○ HIGH', rew: '★★☆ STOKED' }
          : { cls: 'wgp-ext', haz: '●●● EXTREME', rew: '★★★ JACKPOT' };
      const rHtml = ch.relics.map((r) => `<div class="wcrelic"><div class="hico">${relicIconSvg(r)}</div><div><div class="wcrtag">FORGE RELIC INCLUDED</div><div class="wcrname">${r.name}</div><div class="wcrdesc">${r.short}</div></div></div>`).join('');
      btn.innerHTML = `
        <div class="wctop"><span class="wckey">KEY [${ch.key}]</span><span class="wcmult">${ch.multLabel}</span></div>
        <div class="wchd"><div class="wcrest">${wagerCrestSvg(ch.id)}</div><div><div class="wcname">${ch.name}</div><div class="wcproj">${proj}</div></div></div>
        <ul class="wcmods">${ch.pros.map((t) => `<li class="wcpro">＋ ${t}</li>`).join('')}${ch.cons.map((t) => `<li class="wccon">▲ ${t}</li>`).join('')}</ul>
        <div class="wcgauge"><span class="${gMeta.cls}">HAZARD ${gMeta.haz}</span><span>REWARD ${gMeta.rew}</span></div>
        <div class="wcrelics">${rHtml}</div>`;
      btn.addEventListener('click', () => this.cb.onPickWager(idx));
      wrap.appendChild(btn);
    });

    this.$('wager-armory').innerHTML = engine.heldRelics.length
      ? engine.heldRelics.map((id) => `<span class="armpill">${RELIC_BY_ID[id]?.name || id}</span>`).join('')
      : '<span class="ehint">No relics forged yet</span>';
  }

  renderGameOver(engine) {
    const rank = scoreRank(engine.score);
    this.$('go-final-score').textContent = engine.score.toLocaleString('en-US');
    this.$('go-rank-badge').textContent = engine.newHighScore ? `RANK ${rank} · NEW HIGH SCORE` : `RANK ${rank} · WAVE ${engine.wave}`;
    const c = engine.causeOfDeath || { headline: `KILLED IN WAVE ${engine.wave}`, detail: 'Press [R] to jump straight back in.', wave: engine.wave };
    this.$('go-cause-main').textContent = c.headline;
    this.$('go-cause-detail').textContent = c.detail;
    this.$('go-killcam-meta').textContent = `WAVE ${c.wave} · IMPACT FRAME`;
    const p = engine.player;
    this.$('go-stats-strip').innerHTML = `
      <div class="smini"><span>PARRIES</span><strong>${p.parries}</strong></div>
      <div class="smini"><span>GRAZES</span><strong>${p.grazes}</strong></div>
      <div class="smini"><span>PEAK RISK</span><strong>×${p.peakRisk.toFixed(1)}</strong></div>`;
    this.renderLeaderboard(engine);
    this.renderSparkline(engine);
  }

  renderLeaderboard(engine) {
    this.$('go-leaderboard').innerHTML = engine.leaderboard.map((r, i) => `
      <li class="lbrow ${r.isCurrent ? 'you' : ''}"><span class="lbr">#${i + 1}</span><span class="lbi">${r.initials}</span><span class="lbs">${r.score.toLocaleString('en-US')}</span><span class="lbw">W${r.wave}</span></li>`).join('');
  }

  renderSparkline(engine) {
    const c = this.$('sparkline-canvas'); if (!c) return;
    const g = c.getContext('2d'), w = c.width, h = c.height;
    g.clearRect(0, 0, w, h); g.fillStyle = '#132238'; g.fillRect(0, 0, w, h);
    const pL = 38, pR = 32, pT = 20, pB = 26, pw = w - pL - pR, ph = h - pT - pB;

    g.strokeStyle = 'rgba(248,240,220,0.14)'; g.lineWidth = 1;
    for (let i = 0; i <= 4; i++) { const y = pT + (ph * i) / 4; g.beginPath(); g.moveTo(pL, y); g.lineTo(w - pR, y); g.stroke(); }

    const hist = engine.waveHistory.length ? engine.waveHistory : [{ wave: 1, score: engine.score, peakRisk: engine.player.peakRisk }];
    const maxS = Math.max(10000, ...hist.map((d) => d.score));
    const xAt = (i) => (hist.length === 1 ? pL + pw * 0.5 : pL + (pw * i) / (hist.length - 1));
    const yS = (v) => pT + ph - (v / maxS) * ph;
    const yR = (v) => pT + ph - (Math.min(8, v) / 8) * ph;

    // Gold area under Score curve
    g.beginPath(); hist.forEach((d, i) => (i ? g.lineTo(xAt(i), yS(d.score)) : g.moveTo(xAt(i), yS(d.score))));
    g.lineTo(xAt(hist.length - 1), pT + ph); g.lineTo(xAt(0), pT + ph); g.closePath();
    g.fillStyle = 'rgba(247,192,67,0.22)'; g.fill();

    // Score & Risk polylines
    g.strokeStyle = '#f7c043'; g.lineWidth = 3;
    g.beginPath(); hist.forEach((d, i) => (i ? g.lineTo(xAt(i), yS(d.score)) : g.moveTo(xAt(i), yS(d.score)))); g.stroke();
    g.strokeStyle = '#ef5b3a'; g.lineWidth = 2.4; g.setLineDash([5, 3]);
    g.beginPath(); hist.forEach((d, i) => (i ? g.lineTo(xAt(i), yR(d.peakRisk)) : g.moveTo(xAt(i), yR(d.peakRisk)))); g.stroke(); g.setLineDash([]);

    g.font = 'bold 10px "Courier New", monospace'; g.textAlign = 'center';
    hist.forEach((d, i) => {
      const x = xAt(i);
      g.fillStyle = '#f7c043'; g.beginPath(); g.arc(x, yS(d.score), 3.8, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#ef5b3a'; g.beginPath(); g.arc(x, yR(d.peakRisk), 3.4, 0, Math.PI * 2); g.fill();
      g.fillStyle = i === hist.length - 1 ? '#ff7b66' : '#d7e2f2';
      g.fillText(`W${d.wave}`, x, h - 8);
    });

    // Crimson FATAL marker nudged left with crisp pointer tick so W6 dots stay 100% unobstructed!
    const last = hist[hist.length - 1], lx = xAt(hist.length - 1), ly = yS(last.score);
    const bx = lx - 104, by = Math.max(5, ly - 10);
    g.strokeStyle = '#ffd85c'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(bx + 64, by + 7); g.lineTo(lx - 5, ly); g.stroke();
    g.fillStyle = '#c42b2f'; g.fillRect(bx, by, 64, 15);
    g.strokeStyle = '#ffd85c'; g.lineWidth = 1.3; g.strokeRect(bx, by, 64, 15);
    g.fillStyle = '#fff9eb'; g.font = 'bold 9.5px "Courier New", monospace'; g.textAlign = 'center';
    g.fillText(`✕ FATAL W${last.wave}`, bx + 32, by + 11);

    // Left Y-axis (Score) + Right Y-axis (Risk ×1..×8)
    g.font = 'bold 10px "Courier New", monospace';
    g.textAlign = 'right'; g.fillStyle = '#f7c043';
    g.fillText(`${Math.round(maxS / 1000)}k`, pL - 5, pT + 4);
    g.fillText('0', pL - 5, pT + ph + 3);
    g.textAlign = 'left'; g.fillStyle = '#ff8a6b';
    g.fillText('×8', w - pR + 4, pT + 4);
    g.fillText('×4', w - pR + 4, pT + ph * 0.5 + 3);
    g.fillText('×1', w - pR + 4, pT + ph + 3);
  }
}
