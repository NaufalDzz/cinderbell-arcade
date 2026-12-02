// High-stakes between-wave Foundry Wager dilemma generator (SAFE TEMPER / OVERCLOCK / BLOOD TOLL).
import { RELICS, computeSetCounts } from './relic-synergy-forge.js';

export const formatEstScore = (v) => (v >= 1e6 ? `+${(v / 1e6).toFixed(2)}M` : `+${Math.round(v / 1e3)}k`);

export function generateWagerChoices(engine) {
  const held = engine.heldRelics || [], counts = computeSetCounts(held);
  const pool = RELICS.filter((r) => !held.includes(r.id));
  const picks = (pool.length >= 4 ? [...pool] : [...RELICS]).sort((a, b) => (counts[b.set] - counts[a.set]) || (engine.rng() - 0.5));
  const base = Math.round((78000 + (engine.wave + 1) * 20000) * Math.max(1, Math.min(1.6, engine.player.heat * 0.22)));
  return [
    { id: 'temper', tier: 'tier-safe', key: '1', name: 'SAFE TEMPER', tag: 'LOW RISK', mult: 1, multLabel: '×1.0', estLabel: formatEstScore(base), headline: '+1 Hull Heart & Quench All Slag', tradeoff: 'Resets Heat Multiplier to ×1.0', pros: ['Restore +1 Hull & cool Molten Lanes', 'Calm enemy fire cadence'], cons: ['Resets Heat down to ×1.0'], relics: [picks[2] || picks[0]], heal: 1, resetHeat: true, maxHullDelta: 0, densityMult: 1, fireRateMult: 1, waveRadiusMult: 1, grazeHeatMult: 1, startBellFull: false, hazardLevel: 'LOW' },
    { id: 'stoke', tier: 'tier-stoke', key: '2', name: 'OVERCLOCK', tag: 'HIGH REWARD', mult: 2.5, multLabel: '×2.5', estLabel: formatEstScore(Math.round(base * 2.5)), headline: '+40% Graze Heat & ×2.5 Score', tradeoff: '+20% Enemy Volley · +1 Molten Lane', pros: ['Keep full Heat + 4 Gold Ingots', '+40% Graze Overdrive charge'], cons: ['+20% Enemy fire rate & +1 Slag Lane'], relics: [picks[0]], heal: 0, resetHeat: false, maxHullDelta: 0, densityMult: 1.2, fireRateMult: 1.2, waveRadiusMult: 1, grazeHeatMult: 1.4, startBellFull: false, hazardLevel: 'HIGH' },
    { id: 'gambit', tier: 'tier-gambit', key: '3', name: 'BLOOD TOLL', tag: 'EXTREME', mult: 4, multLabel: '×4.0', estLabel: formatEstScore(Math.round(base * 4)), headline: '+65% Parry Wave & +2 Relics', tradeoff: '-1 Max Hull · Dual Molten Surge', pros: ['Great Bell Toll starts 100% READY', '+65% Bullet-Shatter Wave Radius'], cons: ['-1 Max Hull (Glass Crucible)'], relics: [picks[1] || picks[0], picks[3] || picks[0]], heal: 0, resetHeat: false, maxHullDelta: -1, densityMult: 1.3, fireRateMult: 1.3, waveRadiusMult: 1.65, grazeHeatMult: 1.25, startBellFull: true, hazardLevel: 'EXTREME' },
  ];
}
