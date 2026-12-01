// 12 Forge Relics, Foundry Wager generator, synergy aggregator, and inline SVG micro-emblems.

export const RELICS = [
  { id: 'split_chime', name: 'Split Chime', short: 'Parry bolts split ×2', color: '#ffd254', g: 'split' },
  { id: 'magnetic_slag', name: 'Magnetic Slag', short: 'Ingots pull ×2.4, +35%', color: '#f09432', g: 'magnet' },
  { id: 'quicksilver_dash', name: 'Quicksilver Dash', short: '+1 Dash pip, -30% CD', color: '#3bc2b3', g: 'dash' },
  { id: 'aftershock_gong', name: 'Aftershock Gong', short: '3rd strike emits gong', color: '#e6582e', g: 'gong' },
  { id: 'amber_ward', name: 'Amber Ward', short: 'Blocks 1 hit per wave', color: '#f2b830', g: 'ward' },
  { id: 'echo_parry', name: 'Echo Parry', short: '+3f Parry window, +20% spd', color: '#fff0a6', g: 'echo' },
  { id: 'molten_trail', name: 'Molten Trail', short: 'Dash drops ember pools', color: '#e85227', g: 'flame' },
  { id: 'bell_chorus', name: 'Bell Chorus', short: 'Toll Super rings twice', color: '#f7c548', g: 'bell' },
  { id: 'furnace_core', name: 'Furnace Core', short: 'Chain decays 40% slower', color: '#d94426', g: 'core' },
  { id: 'brass_focus', name: 'Brass Focus', short: 'Graze ring +14px, +50% risk', color: '#59b5ff', g: 'ring' },
  { id: 'iron_resolve', name: 'Iron Resolve', short: '+35% strike dmg, wider arc', color: '#788ea8', g: 'anvil' },
  { id: 'overclocked_clapper', name: 'Overclock Clapper', short: '-25% swing CD, +15% Bell', color: '#f0a630', g: 'spark' },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function computeRelicMods(held) {
  const has = (id) => held.includes(id);
  return {
    splitChime: has('split_chime'), magnetMult: has('magnetic_slag') ? 2.4 : 1.0, ingotBonus: has('magnetic_slag') ? 1.35 : 1.0,
    maxDashPips: has('quicksilver_dash') ? 3 : 2, dashCdScale: has('quicksilver_dash') ? 0.7 : 1.0,
    aftershockGong: has('aftershock_gong'), amberWard: has('amber_ward'),
    parryBonusFrames: has('echo_parry') ? 3 : 0, boltSpeedMult: has('echo_parry') ? 1.2 : 1.0,
    moltenTrail: has('molten_trail'), bellChorus: has('bell_chorus'), chainDecayScale: has('furnace_core') ? 1.45 : 1.0,
    grazeBonusPx: has('brass_focus') ? 14 : 0, grazeRiskScale: has('brass_focus') ? 1.5 : 1.0,
    strikeDmgMult: has('iron_resolve') ? 1.35 : 1.0, strikeArcBonus: has('iron_resolve') ? 0.34 : 0,
    strikeCdScale: has('overclocked_clapper') ? 0.75 : 1.0, bellGainMult: has('overclocked_clapper') ? 1.15 : 1.0,
  };
}

export function generateWagerChoices(held, rng) {
  const pool = RELICS.filter((r) => !held.includes(r.id));
  const fb = pool.length >= 4 ? [...pool] : [...RELICS];
  for (let i = fb.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [fb[i], fb[j]] = [fb[j], fb[i]]; }
  return [
    { id: 'safe', tier: 'tier-safe', key: '1', name: 'SAFE TEMPER', mult: 1.0, multLabel: '×1.0 SCORE', pros: ['+1 Heart restored (up to max)', 'Standard volley cadence', '+1 Forge Relic bound'], cons: ['No bonus score multiplier'], relics: [fb[0]], heal: 1, cursedOneHp: false, densityMult: 1.0, startBellFull: false },
    { id: 'stoke', tier: 'tier-stoke', key: '2', name: 'STOKE THE KILN', mult: 2.5, multLabel: '×2.5 SCORE', pros: ['×2.5 Wave Score Multiplier', '+4 Bonus Gold Ingots on wave start', '+1 Forge Relic bound'], cons: ['+25% Enemy volley density & speed'], relics: [fb[1] || fb[0]], heal: 0, cursedOneHp: false, densityMult: 1.25, startBellFull: false },
    { id: 'gambit', tier: 'tier-gambit', key: '3', name: 'CRUCIBLE GAMBIT', mult: 4.0, multLabel: '×4.0 SCORE', pros: ['×4.0 Wave Score Multiplier', '+2 Forge Relics bound at once', 'Toll the Bell starts 100% READY'], cons: ['1-HP Cursed Glass for this wave!'], relics: [fb[2] || fb[0], fb[3] || fb[1]], heal: 0, cursedOneHp: true, densityMult: 1.35, startBellFull: true },
  ];
}

export function relicIconSvg(r) {
  const c = r.color || '#e5a432', s = 'stroke="#161820" stroke-width="1.6"';
  const m = {
    split: `<path d="M5 12h6l6-6M11 12l6 6" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="5" cy="12" r="3" fill="${c}" ${s}/>`,
    magnet: `<path d="M7 5v8a5 5 0 0 0 10 0V5" stroke="${c}" stroke-width="3.2" fill="none"/><rect x="5" y="4" width="4" height="3" fill="#161820"/><rect x="15" y="4" width="4" height="3" fill="#161820"/>`,
    dash: `<path d="M4 15l8-9 2 4 6-3-8 10-2-4z" fill="${c}" ${s}/>`,
    gong: `<circle cx="12" cy="12" r="7.5" fill="${c}" ${s}/><circle cx="12" cy="12" r="3.2" fill="#fff6d6" ${s}/>`,
    ward: `<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" fill="${c}" ${s}/>`,
    echo: `<circle cx="12" cy="12" r="3.5" fill="${c}" ${s}/><circle cx="12" cy="12" r="7.5" fill="none" stroke="#161820" stroke-width="1.5" stroke-dasharray="3 2"/>`,
    flame: `<path d="M12 3c3 4 6 6.5 6 10.5a6 6 0 1 1-12 0c0-3 2-5.5 3.5-7.5 0 2 1 3 2.5 3z" fill="${c}" ${s}/>`,
    bell: `<path d="M12 4c-3.5 0-6 2.7-6 6.5V15l-2 2h16l-2-2v-4.5C18 6.7 15.5 4 12 4z" fill="${c}" ${s}/><circle cx="12" cy="19" r="2" fill="#161820"/>`,
    core: `<polygon points="12,3 20,12 12,21 4,12" fill="${c}" ${s}/><circle cx="12" cy="12" r="3" fill="#fff6d6"/>`,
    ring: `<circle cx="12" cy="12" r="7" fill="none" stroke="${c}" stroke-width="2.6"/><circle cx="12" cy="12" r="2.5" fill="#161820"/>`,
    anvil: `<path d="M4 9h16l-2 4h-3l2 6H7l2-6H5z" fill="${c}" ${s}/>`,
    spark: `<polygon points="12,2 14.5,9.5 22,12 14.5,14.5 12,22 9.5,14.5 2,12 9.5,9.5" fill="${c}" ${s}/>`,
  };
  return `<svg viewBox="0 0 24 24" width="20" height="20">${m[r.g] || m.bell}</svg>`;
}

export function enemyIconSvg(sp) {
  const c = sp.color, a = sp.accent, s = 'stroke="#161820" stroke-width="1.6"';
  const m = {
    slag_beetle: `<ellipse cx="12" cy="13" rx="7" ry="6" fill="${c}" ${s}/><circle cx="12" cy="7" r="3" fill="${a}" ${s}/>`,
    cinder_mortar: `<rect x="6" y="6" width="12" height="10" rx="3" fill="${c}" ${s}/><rect x="8" y="4" width="8" height="4" fill="${a}" ${s}/>`,
    spindle_turret: `<polygon points="12,3 15,7 20,7 17,12 20,17 15,17 12,21 9,17 4,17 7,12 4,7 9,7" fill="${c}" ${s}/><circle cx="12" cy="12" r="3.5" fill="${a}" ${s}/>`,
    quench_wisp: `<path d="M12 3c4 5 6 7.5 6 11a6 6 0 1 1-12 0c0-3.5 2-6 6-11z" fill="${c}" ${s}/><circle cx="10" cy="14" r="1.4" fill="#161820"/><circle cx="14" cy="14" r="1.4" fill="#161820"/>`,
    anvil_crusher: `<polygon points="5,6 19,6 21,15 16,20 8,20 3,15" fill="${c}" ${s}/><path d="M6 10h12l-2 5H8z" fill="${a}" ${s}/>`,
    bellows_twin: `<circle cx="8" cy="12" r="5" fill="${c}" ${s}/><circle cx="16" cy="12" r="5" fill="${c}" ${s}/><line x1="8" y1="12" x2="16" y2="12" stroke="${a}" stroke-width="2.5"/>`,
    crucible_splitter: `<polygon points="12,3 20,8 20,16 12,21 4,16 4,8" fill="${c}" ${s}/><path d="M12 4v16" stroke="${a}" stroke-width="1.8"/>`,
    furnace_hound: `<polygon points="4,16 8,7 12,10 16,6 20,14 14,19 7,19" fill="${c}" ${s}/><circle cx="15" cy="12" r="1.8" fill="${a}"/>`,
  };
  return `<svg viewBox="0 0 24 24" width="20" height="20">${m[sp.id] || m.slag_beetle}</svg>`;
}
