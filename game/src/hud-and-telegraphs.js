// Translucent midnight-obsidian & forged-brass edge HUD, floating Forge Set ribbon, and Wager modal sync.

import { FORGE_SETS, RELIC_BY_ID, relicIconSvg } from './relic-synergy-forge.js';
import { renderDebriefModal } from './run-telemetry-debrief.js';

export class FoundryHud {
  constructor(handlers) {
    this.h = handlers;
    this.lastWagerKey = '';
    this.lastRelicKey = '';
    this.lastState = '';
    this._bindButtons();
  }

  _bindButtons() {
    const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
    on('btn-pause', () => this.h.onPause());
    on('btn-mute', () => this.h.onMute());
    on('btn-restart', () => this.h.onRestart());
    on('btn-resume', () => this.h.onPause());
    on('btn-pause-restart', () => this.h.onRestart());
    on('btn-go-restart', () => this.h.onRestart());
    on('btn-save-initials', () => {
      const inp = document.getElementById('initials-input');
      if (inp) this.h.onSaveInitials(inp.value);
    });
  }

  sync(engine) {
    const p = engine.player;
    this._txt('hud-wave', `WAVE ${engine.wave}/10`);
    this._txt('hud-sub', `${engine.waveTitle} · ${engine.wager?.multLabel || '×1.0'}`);
    this._txt('hud-hearts', '♥'.repeat(Math.max(0, p.lives)) + '♡'.repeat(Math.max(0, p.maxLives - p.lives)));
    this._txt('hud-credits', `CREDITS 0${p.credits}`);
    this._txt('hud-chain', `×${p.chain}`);
    this._txt('hud-heat', `×${p.heat.toFixed(1)}`);
    this._txt('hud-score', engine.score.toLocaleString());
    this._txt('hud-best', engine.bestScore().toLocaleString());

    const rem = engine.enemies.length + (engine.boss ? 1 : 0);
    const prog = Math.max(0.06, Math.min(1, 1 - rem / Math.max(1, engine.waveTotalFoes)));
    this._bar('hud-wave-bar', prog * 100);

    // Boss health plate + active phase & intent badge.
    const bossEl = document.getElementById('hud-boss');
    if (engine.boss && engine.boss.hp > 0) {
      const b = engine.boss;
      bossEl.classList.remove('hidden');
      this._txt('boss-name', `${b.name} — PHASE ${['I', 'II', 'III'][b.phase - 1] || 'I'}`);
      this._txt('boss-phase', b.phases[b.phase - 1] || '');
      this._txt('boss-desc', b.intentLabel ? `NEXT: ${b.intentLabel}` : b.weakTip);
      this._bar('boss-hp-fill', Math.max(0, (b.hp / b.maxHp) * 100));
    } else {
      bossEl.classList.add('hidden');
    }

    // Floating compact active relic + Forge Set bonus ribbon (zero sidebar clutter!).
    this._syncRelicRibbon(engine);

    // Bottom edge dock gauges.
    const strikeReady = p.strikeCooldown === 0 ? 100 : Math.max(10, 100 - (p.strikeCooldown / 22) * 100);
    this._bar('ab-strike-fill', strikeReady);
    this._txt('dash-pips', '●'.repeat(p.dashPips) + '○'.repeat(Math.max(0, engine.mods.maxDashPips - p.dashPips)));
    this._bar('ab-dash-fill', (p.dashPips / Math.max(1, engine.mods.maxDashPips)) * 100);
    this._bar('ab-bell-fill', p.bellMeter);
    this._txt('bell-pct', p.bellMeter >= 100 ? 'READY!' : `${Math.round(p.bellMeter)}%`);
    document.getElementById('ab-bell')?.classList.toggle('ready', p.bellMeter >= 100);
    this._txt('dock-heat', `×${p.heat.toFixed(1)}`);
    this._bar('dock-heat-fill', ((p.heat - 1) / 7) * 100);
    this._txt('btn-mute', engine.audio.muted ? 'M MUTED' : 'M SOUND');

    // Modals.
    document.getElementById('modal-pause').classList.toggle('hidden', engine.state !== 'paused');
    document.getElementById('modal-wager').classList.toggle('hidden', engine.state !== 'wager');
    document.getElementById('modal-gameover').classList.toggle('hidden', engine.state !== 'gameover');

    if (engine.state === 'wager') this._renderWager(engine);
    if (engine.state === 'gameover' && this.lastState !== 'gameover') renderDebriefModal(engine);
    this.lastState = engine.state;
  }

  _syncRelicRibbon(engine) {
    const key = `${engine.heldRelics.join(',')}|${engine.mods.activeBonuses.map((b) => b.set + b.tier).join(',')}`;
    if (key === this.lastRelicKey) return;
    this.lastRelicKey = key;
    const el = document.getElementById('relic-ribbon');
    if (!el) return;
    const setPills = engine.mods.activeBonuses.map((b) => {
      const s = FORGE_SETS[b.set];
      return `<span class="set-pill" style="border-color:${s.color};color:${s.color}">⚡ ${s.name} ${b.tier} · ${b.text}</span>`;
    }).join('');
    const maxChips = engine.mods.activeBonuses.length >= 2 ? 3 : 5;
    const relicPills = engine.heldRelics.slice(0, maxChips).map((id) => {
      const r = RELIC_BY_ID[id];
      return r ? `<span class="relic-chip" title="${r.short}">${relicIconSvg(r)}<span>${r.name}</span></span>` : '';
    }).join('');
    const extra = engine.heldRelics.length > maxChips ? `<span class="relic-chip">+${engine.heldRelics.length - maxChips}</span>` : '';
    el.innerHTML = setPills + relicPills + extra;
    el.classList.toggle('hidden', !setPills && !relicPills);
  }

  _renderWager(engine) {
    const key = `${engine.wave}:${engine.wagerChoices.map((c) => c.id + c.relics.map((r) => r.id).join('+')).join('|')}`;
    if (key === this.lastWagerKey) return;
    this.lastWagerKey = key;

    const sum = engine.wagerSummary || { clearedWave: engine.wave, waveScoreGain: 0, clearBonus: 0, peakHeat: 1 };
    this._txt('wager-clear-title', `WAVE ${sum.clearedWave} CLEARED · ${sum.flawless ? 'FLAWLESS TEMPER BONUS!' : 'FOUNDRY TEMPERING'}`);
    const sets = engine.mods.sets;
    const bestSet = Object.entries(sets).sort((a, b) => b[1] - a[1])[0];
    const setProg = bestSet && bestSet[1] > 0 ? `${FORGE_SETS[bestSet[0]].name} ${bestSet[1]}/3` : 'FORGE SET 0/3';
    this._txt('wager-progress', `WAVE ${engine.wave}/10 · ${engine.heldRelics.length}/16 RELICS · ${setProg}`);

    document.getElementById('wager-breakdown').innerHTML =
      `<div class="wb"><span>WAVE GAIN</span><strong>+${sum.waveScoreGain.toLocaleString()}</strong></div>` +
      `<div class="wb"><span>CLEAR BONUS</span><strong>+${sum.clearBonus.toLocaleString()}</strong></div>` +
      `<div class="wb"><span>PEAK HEAT</span><strong>×${sum.peakHeat.toFixed(1)}</strong></div>`;

    const cards = document.getElementById('wager-cards');
    cards.innerHTML = engine.wagerChoices.map((c, idx) => {
      const rHtml = c.relics.map((r) => {
        const s = FORGE_SETS[r.set];
        const nextN = Math.min(3, (sets[r.set] || 0) + 1);
        const pips = '●'.repeat(nextN) + '○'.repeat(3 - nextN);
        return `<div class="wrel">${relicIconSvg(r)}<div><strong>${r.name}</strong><small style="color:${s.color}">${pips} ${s.name} ${nextN}/3 · ${r.short}</small></div></div>`;
      }).join('');
      return `
        <button class="wcard ${c.tier}" data-idx="${idx}" type="button">
          <div class="wctop"><span class="wkey">KEY [${c.key}]</span><span class="wmult">${c.multLabel}</span></div>
          <div class="wcname">${c.name}</div>
          <div class="wcest">EST. ${c.estLabel} NEXT WAVE · ${c.hazardLevel} RISK</div>
          <div class="wctrade"><strong>${c.headline}</strong><span>${c.tradeoff}</span></div>
          <ul class="wlist">${c.pros.map((x) => `<li class="pro">+ ${x}</li>`).join('')}${c.cons.map((x) => `<li class="con">▲ ${x}</li>`).join('')}</ul>
          <div class="wrels">${rHtml}</div>
        </button>`;
    }).join('');
    cards.querySelectorAll('.wcard').forEach((btn) => {
      btn.addEventListener('click', () => this.h.onPickWager(Number(btn.dataset.idx)));
    });
  }

  renderLeaderboard(engine) { renderDebriefModal(engine); }
  _txt(id, val) { const el = document.getElementById(id); if (el && el.textContent !== String(val)) el.textContent = String(val); }
  _bar(id, pct) { const el = document.getElementById(id); if (el) el.style.width = `${Math.max(0, Math.min(100, pct)).toFixed(1)}%`; }
}
