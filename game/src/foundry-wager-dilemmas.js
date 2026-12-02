// High-stakes between-wave Foundry Wager dilemma generator with exact live risk/reward math.

import { FORGE_SETS, RELICS, computeSetCounts } from './relic-synergy-forge.js';

export function formatEstScore(val) {
  return val >= 1000000 ? `+${(val / 1000000).toFixed(2)}M` : `+${Math.round(val / 1000)}k`;
}

export function generateWagerChoices(engine) {
  const held = engine.heldRelics || [];
  const counts = computeSetCounts(held);
  const pool = RELICS.filter((r) => !held.includes(r.id));
  const picks = pool.length >= 4 ? [...pool] : [...RELICS];
  picks.sort((a, b) => (counts[b.set] - counts[a.set]) || (engine.rng() - 0.5));

  const nextWave = engine.wave + 1;
  const baseEst = Math.round((72000 + nextWave * 18000) * Math.max(1.0, Math.min(1.6, engine.player.heat * 0.22)));
  const rSafe = picks[2] || picks[0];
  const rStoke = picks[0];
  const rGambit1 = picks[1] || picks[0];
  const rGambit2 = picks[3] || picks[0];

  const pipStr = (r) => {
    const n = Math.min(3, (counts[r.set] || 0) + 1);
    return `${'●'.repeat(n)}${'○'.repeat(3 - n)} ${FORGE_SETS[r.set].name} ${n}/3`;
  };

  return [
    {
      id: 'temper', tier: 'tier-safe', key: '1', name: 'TEMPER HULL',
      mult: 1.0, multLabel: '×1.0 SCORE', estLabel: formatEstScore(baseEst),
      headline: '+1 Hull & Quench All Slag', tradeoff: 'Resets Heat Multiplier to ×1.0',
      pros: ['Restore +1 Hull Heart & clear Molten Lanes', `Bind ${rSafe.name} (${pipStr(rSafe)})`, 'Standard enemy fire cadence'],
      cons: ['Heat Multiplier resets down to ×1.0', 'No wager score multiplier bonus'],
      relics: [rSafe], heal: 1, resetHeat: true, maxHullDelta: 0,
      densityMult: 1.0, fireRateMult: 1.0, waveRadiusMult: 1.0, grazeHeatMult: 1.0, startBellFull: false, hazardLevel: 'LOW',
    },
    {
      id: 'stoke', tier: 'tier-stoke', key: '2', name: 'STOKE OVERDRIVE',
      mult: 2.5, multLabel: '×2.5 SCORE', estLabel: formatEstScore(Math.round(baseEst * 2.5)),
      headline: '+40% Graze Multiplier & ×2.5 Score', tradeoff: 'Enemy Fire Rate +20% · +1 Molten Lane',
      pros: ['×2.5 Wave Score & +40% Graze Heat gain', `Bind ${rStoke.name} (${pipStr(rStoke)})`, 'Keep full Heat + 4 Gold Ingots on start'],
      cons: ['+20% Enemy volley rate & faster bolts', '+1 Active Molten Lane on wave start'],
      relics: [rStoke], heal: 0, resetHeat: false, maxHullDelta: 0,
      densityMult: 1.2, fireRateMult: 1.2, waveRadiusMult: 1.0, grazeHeatMult: 1.4, startBellFull: false, hazardLevel: 'HIGH',
    },
    {
      id: 'gambit', tier: 'tier-gambit', key: '3', name: 'HARMONIC GAMBIT',
      mult: 4.0, multLabel: '×4.0 SCORE', estLabel: formatEstScore(Math.round(baseEst * 4.0)),
      headline: '+65% Parry Shockwave & +2 Relics', tradeoff: '-1 Max Hull (Glass Crucible Risk)',
      pros: ['×4.0 Score & +65% Parry Shatter Radius', `Bind ${rGambit1.name} + ${rGambit2.name}`, 'Toll the Great Bell starts 100% READY'],
      cons: ['-1 Max Hull for this wave (Glass Risk)', '+30% Enemy pace & dual Molten Lanes'],
      relics: [rGambit1, rGambit2], heal: 0, resetHeat: false, maxHullDelta: -1,
      densityMult: 1.3, fireRateMult: 1.3, waveRadiusMult: 1.65, grazeHeatMult: 1.25, startBellFull: true, hazardLevel: 'EXTREME',
    },
  ];
}
