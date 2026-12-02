// Forged-brass edge HUD, floating Forge Set ribbon (2 sets supported!), and Warm Anvil-Lit Foundry Wager Altar sync.
import { FORGE_SETS, RELIC_BY_ID, relicIconSvg } from './relic-synergy-forge.js';
import { wagerCardEmblemSvg } from './wager-emblem-art.js';
import { renderDebriefModal } from './run-telemetry-debrief.js';

const $ = (id) => document.getElementById(id);

export class FoundryHud {
  constructor(handlers) {
    this.h = handlers; this.lastWagerKey = ''; this.lastRelicKey = ''; this.lastState = '';
    for (const [id, fn] of [['btn-pause', () => this.h.onPause()], ['btn-mute', () => this.h.onMute()], ['btn-restart', () => this.h.onRestart()], ['btn-resume', () => this.h.onPause()], ['btn-pause-restart', () => this.h.onRestart()], ['btn-go-restart', () => this.h.onRestart()], ['btn-save-initials', () => { const i = $('initials-input'); if (i) this.h.onSaveInitials(i.value); }]]) $(id)?.addEventListener('click', fn);
  }

  sync(e) {
    const p = e.player;
    $('stage')?.classList.toggle('eclipse-mode', !!e.eclipseMode || e.wave >= 9);
    this._t('hud-wave', `WAVE ${e.wave}/10`); this._t('hud-sub', `${e.waveTitle.toUpperCase()} · ${e.wager?.multLabel || '×1.0'}`);
    this._t('hud-hearts', '♥'.repeat(Math.max(0, p.lives)) + '♡'.repeat(Math.max(0, p.maxLives - p.lives)));
    this._t('hud-credits', `CR 0${p.credits}`); this._t('hud-chain', `CHAIN ${p.chain}`); this._t('hud-heat', `×${p.heat.toFixed(1)} HEAT`);
    this._t('hud-score', e.score.toLocaleString()); this._t('hud-best', e.bestScore().toLocaleString());
    this._b('hud-wave-bar', Math.max(0.08, Math.min(1, 1 - (e.enemies.length + (e.boss ? 1 : 0)) / Math.max(1, e.waveTotalFoes))) * 100);

    const bossEl = $('hud-boss');
    if (e.boss && e.boss.hp > 0) {
      const b = e.boss; bossEl.classList.remove('hidden');
      this._t('boss-name', `${b.name} · PHASE ${['I', 'II', 'III'][b.phase - 1] || 'I'}`);
      this._t('boss-phase', b.phases[b.phase - 1] || ''); this._t('boss-desc', b.intentLabel ? `NEXT: ${b.intentLabel}` : b.weakTip);
      this._b('boss-hp-fill', Math.max(0, (b.hp / b.maxHp) * 100));
    } else bossEl.classList.add('hidden');

    this._syncRelicRibbon(e);
    this._b('ab-strike-fill', p.strikeCooldown === 0 ? 100 : Math.max(10, 100 - (p.strikeCooldown / 22) * 100));
    this._t('dash-pips', '●'.repeat(p.dashPips) + '○'.repeat(Math.max(0, e.mods.maxDashPips - p.dashPips)));
    this._b('ab-dash-fill', (p.dashPips / Math.max(1, e.mods.maxDashPips)) * 100);
    this._b('ab-bell-fill', p.bellMeter);
    this._t('bell-pct', p.tollingActive ? 'TOLLING!' : p.bellMeter >= 100 ? 'READY!' : `${Math.round(p.bellMeter)}%`);
    $('ab-bell')?.classList.toggle('ready', p.bellMeter >= 100 || !!p.tollingActive);
    this._t('dock-heat', `×${p.heat.toFixed(1)}`); this._b('dock-heat-fill', ((p.heat - 1) / 8) * 100);
    this._t('btn-mute', e.audio.muted ? 'M MUTED' : 'M SOUND');

    $('modal-pause').classList.toggle('hidden', e.state !== 'paused');
    $('modal-wager').classList.toggle('hidden', e.state !== 'wager');
    $('modal-gameover').classList.toggle('hidden', e.state !== 'gameover');
    if (e.state === 'wager') this._renderWager(e);
    if (e.state === 'gameover' && this.lastState !== 'gameover') renderDebriefModal(e);
    this.lastState = e.state;
  }

  _syncRelicRibbon(e) {
    const key = `${e.heldRelics.join(',')}|${e.mods.activeBonuses.map((b) => b.set + b.tier).join(',')}`;
    if (key === this.lastRelicKey) return; this.lastRelicKey = key;
    const el = $('relic-ribbon'); if (!el) return;
    const sp = e.mods.activeBonuses.slice(0, 2).map((b) => { const s = FORGE_SETS[b.set]; return `<span class="set-pill" style="border-color:${s.color};color:${s.color}">⚡ ${s.name} ${b.tier}</span>`; }).join('');
    const rp = e.heldRelics.slice(0, e.mods.activeBonuses.length >= 2 ? 4 : 3).map((id) => { const r = RELIC_BY_ID[id]; return r ? `<span class="relic-chip" title="${r.short}">${relicIconSvg(r)}<span>${r.name}</span></span>` : ''; }).join('');
    el.innerHTML = sp + rp; el.classList.toggle('hidden', !sp && !rp);
  }

  _renderWager(e) {
    const key = `${e.wave}:${e.wagerChoices.map((c) => c.id + c.relics.map((r) => r.id).join('+')).join('|')}`;
    if (key === this.lastWagerKey) return; this.lastWagerKey = key;
    const sum = e.wagerSummary || { clearedWave: e.wave, waveScoreGain: 0, clearBonus: 0, peakHeat: 1 }, sets = e.mods.sets;
    this._t('wager-clear-title', `WAVE ${sum.clearedWave} CLEARED · ${sum.flawless ? 'FLAWLESS TEMPER BONUS' : 'FOUNDRY ALTAR'}`);
    $('wager-breakdown').innerHTML = [['WAVE GAIN', `+${sum.waveScoreGain.toLocaleString()}`], ['CLEAR BONUS', `+${sum.clearBonus.toLocaleString()}`], ['PEAK HEAT', `×${sum.peakHeat.toFixed(1)}`]].map(([k, v]) => `<div class="wb"><span>${k}</span><strong>${v}</strong></div>`).join('');

    const cards = $('wager-cards');
    const PILLS = { temper: ['+1 HULL HEART', 'QUENCH SLAG', 'RESET HEAT ×1.0'], stoke: ['×2.5 WAVE SCORE', '+40% GRAZE HEAT', '+1 SLAG LANE'], gambit: ['×4.0 SCORE +2 RELICS', 'TOLL 100% READY', '-1 MAX HULL'] };
    const BONUS_ROW = {
      temper: ['Quenched Kiln', 'ARENA · Slows Slag Pour -40%', '#56f5e8'],
      stoke: ['Resonance Surge', 'ARENA · +40% Bell Wave Radius', '#ffe270'],
    };
    cards.innerHTML = e.wagerChoices.map((c, idx) => {
      const u3 = c.relics.some((r) => (sets[r.set] || 0) === 2);
      const rHtml = c.relics.map((r) => {
        const s = FORGE_SETS[r.set], pN = Math.min(3, sets[r.set] || 0), nN = Math.min(3, pN + 1);
        const pips = [0, 1, 2].map((i) => `<i class="spip ${i < pN ? 'on' : i < nN ? 'new' : ''}" style="--sc:${s.color}"></i>`).join('');
        return `<div class="wrel">${relicIconSvg(r)}<div class="wrel-txt"><strong>${r.name}</strong><div class="wpips">${pips}<span style="color:${s.color}">${s.name} ${pN}/3 → ${nN}/3</span></div></div></div>`;
      }).join('') + (BONUS_ROW[c.id] ? `<div class="wrel wrel-fx"><span class="wfx-ic" style="color:${BONUS_ROW[c.id][2]}">✦</span><div class="wrel-txt"><strong>${BONUS_ROW[c.id][0]}</strong><div class="wpips"><span style="color:${BONUS_ROW[c.id][2]}">${BONUS_ROW[c.id][1]}</span></div></div></div>` : '');
      const ph = (PILLS[c.id] || PILLS.gambit).map((t, i) => `<span class="wpill ${i === 2 ? 'con' : 'pro'}">${t}</span>`).join('');
      return `<button class="wcard ${c.tier}" data-idx="${idx}" type="button"><div class="wctop"><span class="wkey">[${c.key}] ${c.tag}</span><span class="wmult">${c.multLabel} SCORE</span></div><div class="wemblem-box">${wagerCardEmblemSvg(c.id)}</div><div class="wcname">${c.name}</div><div class="wcest">EST. ${c.estLabel} NEXT WAVE</div><div class="wpill-row">${ph}</div>${u3 ? '<div class="wunlock">⚡ SET 3/3 UNLOCKED!</div>' : '<div class="wunlock safe">✦ SAFE RECOVERY TEMPER</div>'}<div class="wrels">${rHtml}</div></button>`;
    }).join('');
    cards.querySelectorAll('.wcard').forEach((btn) => btn.addEventListener('click', () => this.h.onPickWager(Number(btn.dataset.idx))));
  }

  renderLeaderboard(e) { renderDebriefModal(e); }
  _t(id, v) { const el = $(id); if (el && el.textContent !== String(v)) el.textContent = String(v); }
  _b(id, pct) { const el = $(id); if (el) el.style.width = `${Math.max(0, Math.min(100, pct)).toFixed(1)}%`; }
}
