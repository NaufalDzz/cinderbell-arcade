// 16 combinatorial Forge Relics across 4 Forge Sets (RESONANCE, QUICKSILVER, CRUCIBLE, AEGIS) with 2pc/3pc bonuses.

export const FORGE_SETS = {
  resonance: { id: 'resonance', name: 'RESONANCE', color: '#ffd86b', b2: 'Chain arcs +1 Bell', b3: 'Waves shatter +40% wider & +12% Toll' },
  quicksilver: { id: 'quicksilver', name: 'QUICKSILVER', color: '#42e0d2', b2: '+1 Dash & Graze +14px', b3: 'Dash cools Molten Lanes & ×2 Graze' },
  crucible: { id: 'crucible', name: 'CRUCIBLE', color: '#ff6e30', b2: '-20% Strike CD & slow decay', b3: 'Every 3rd strike rings mini-bell wave' },
  aegis: { id: 'aegis', name: 'AEGIS', color: '#8db4ff', b2: 'Block 1 hit/wave & +25% dmg', b3: 'Parry pulls all ingots & +15% Ward' },
};

export const RELICS = [
  { id: 'split_chime', set: 'resonance', name: 'Split Chime', short: 'Parry bolts split ×2', color: '#ffd86b', g: 'split' },
  { id: 'harmonic_bridge', set: 'resonance', name: 'Harmonic Bridge', short: '+45% Bell lightning dmg', color: '#ffe680', g: 'arc' },
  { id: 'echo_parry', set: 'resonance', name: 'Echo Parry', short: '+4f Parry window, +25% spd', color: '#fff0a6', g: 'echo' },
  { id: 'bell_chorus', set: 'resonance', name: 'Bell Chorus', short: 'Toll Super rings twice', color: '#f7c548', g: 'bell' },

  { id: 'quicksilver_dash', set: 'quicksilver', name: 'Quicksilver Dash', short: '+1 Dash pip, -28% CD', color: '#42e0d2', g: 'dash' },
  { id: 'brass_focus', set: 'quicksilver', name: 'Brass Focus', short: 'Graze ring +16px, +50% heat', color: '#64d2ff', g: 'ring' },
  { id: 'molten_wake', set: 'quicksilver', name: 'Molten Wake', short: 'Dash leaves cooling sparks', color: '#47f0c4', g: 'wake' },
  { id: 'spark_siphon', set: 'quicksilver', name: 'Spark Siphon', short: 'Graze refills +4% Toll', color: '#7de8ff', g: 'spark' },

  { id: 'aftershock_gong', set: 'crucible', name: 'Aftershock Gong', short: '3rd strike emits gong', color: '#ff7034', g: 'gong' },
  { id: 'furnace_core', set: 'crucible', name: 'Furnace Core', short: 'Chain decays 45% slower', color: '#f24b2c', g: 'core' },
  { id: 'overclock_clapper', set: 'crucible', name: 'Overclock Clapper', short: '-22% swing CD, +15% Toll', color: '#ffa834', g: 'clapper' },
  { id: 'slag_temper', set: 'crucible', name: 'Slag Temper', short: '+40% shatter spark score', color: '#ff8a3d', g: 'flame' },

  { id: 'amber_ward', set: 'aegis', name: 'Amber Ward', short: 'Blocks 1 hit per wave', color: '#9bc0ff', g: 'ward' },
  { id: 'iron_resolve', set: 'aegis', name: 'Iron Resolve', short: '+35% strike dmg & wider arc', color: '#85a6db', g: 'anvil' },
  { id: 'magnetic_ingot', set: 'aegis', name: 'Magnetic Ingot', short: 'Ingots pull ×2.6, +35% gold', color: '#b4ceff', g: 'magnet' },
  { id: 'quench_plating', set: 'aegis', name: 'Quench Plating', short: 'Molten burn grace +0.5s', color: '#70d0ff', g: 'shield' },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function computeSetCounts(held) {
  const counts = { resonance: 0, quicksilver: 0, crucible: 0, aegis: 0 };
  for (const id of held) {
    const r = RELIC_BY_ID[id];
    if (r) counts[r.set]++;
  }
  return counts;
}

export function computeRelicMods(held, wagerMods = null) {
  const has = (id) => held.includes(id);
  const sets = computeSetCounts(held);
  const res2 = sets.resonance >= 2, res3 = sets.resonance >= 3;
  const qk2 = sets.quicksilver >= 2, qk3 = sets.quicksilver >= 3;
  const cr2 = sets.crucible >= 2, cr3 = sets.crucible >= 3;
  const ae2 = sets.aegis >= 2, ae3 = sets.aegis >= 3;

  return {
    sets,
    activeBonuses: [
      ...(res3 ? [{ set: 'resonance', tier: '3/3', text: FORGE_SETS.resonance.b3 }] : res2 ? [{ set: 'resonance', tier: '2/3', text: FORGE_SETS.resonance.b2 }] : []),
      ...(qk3 ? [{ set: 'quicksilver', tier: '3/3', text: FORGE_SETS.quicksilver.b3 }] : qk2 ? [{ set: 'quicksilver', tier: '2/3', text: FORGE_SETS.quicksilver.b2 }] : []),
      ...(cr3 ? [{ set: 'crucible', tier: '3/3', text: FORGE_SETS.crucible.b3 }] : cr2 ? [{ set: 'crucible', tier: '2/3', text: FORGE_SETS.crucible.b2 }] : []),
      ...(ae3 ? [{ set: 'aegis', tier: '3/3', text: FORGE_SETS.aegis.b3 }] : ae2 ? [{ set: 'aegis', tier: '2/3', text: FORGE_SETS.aegis.b2 }] : []),
    ],
    splitChime: has('split_chime'),
    chainBellBonus: res2 ? 1 : 0,
    waveRadiusMult: (res3 ? 1.4 : 1.0) * (wagerMods?.waveRadiusMult || 1.0),
    waveTollBonus: res3 ? 12 : 0,
    harmonicDmgMult: has('harmonic_bridge') ? 1.45 : 1.0,
    parryBonusFrames: has('echo_parry') ? 4 : 0,
    boltSpeedMult: has('echo_parry') ? 1.25 : 1.0,
    bellChorus: has('bell_chorus'),
    maxDashPips: 2 + (has('quicksilver_dash') ? 1 : 0) + (qk2 ? 1 : 0),
    dashCdScale: has('quicksilver_dash') ? 0.72 : 1.0,
    grazeBonusPx: (has('brass_focus') ? 16 : 0) + (qk2 ? 14 : 0),
    grazeHeatScale: (has('brass_focus') ? 1.5 : 1.0) * (qk3 ? 1.35 : 1.0) * (wagerMods?.grazeHeatMult || 1.0),
    dashCoolsSlag: has('molten_wake') || qk3,
    sparkSiphon: has('spark_siphon') ? 4 : 0,
    aftershockGong: has('aftershock_gong') || cr3,
    chainDecayScale: (has('furnace_core') ? 1.45 : 1.0) * (cr2 ? 1.35 : 1.0),
    strikeCdScale: (has('overclock_clapper') ? 0.78 : 1.0) * (cr2 ? 0.8 : 1.0),
    bellGainMult: has('overclock_clapper') ? 1.15 : 1.0,
    shatterScoreMult: has('slag_temper') ? 1.4 : 1.0,
    amberWard: has('amber_ward') || ae2,
    strikeDmgMult: (has('iron_resolve') ? 1.35 : 1.0) * (ae2 ? 1.25 : 1.0),
    strikeArcBonus: has('iron_resolve') ? 0.32 : 0,
    magnetMult: (has('magnetic_ingot') ? 2.6 : 1.0) * (ae3 ? 2.0 : 1.0),
    ingotBonus: has('magnetic_ingot') ? 1.35 : 1.0,
    slagGraceFrames: has('quench_plating') ? 32 : 8,
  };
}

export function relicIconSvg(r) {
  const c = r.color || '#ffd86b', s = 'stroke="#0b0e16" stroke-width="1.5"';
  const m = {
    split: `<path d="M4 12h7l6-6M11 12l6 6" stroke="${c}" stroke-width="2.5" fill="none"/><circle cx="5" cy="12" r="3" fill="${c}" ${s}/>`,
    arc: `<path d="M4 17l5-7 3 3 8-9" stroke="${c}" stroke-width="2.5" fill="none"/><circle cx="20" cy="4" r="2.5" fill="${c}"/>`,
    echo: `<circle cx="12" cy="12" r="3.5" fill="${c}" ${s}/><circle cx="12" cy="12" r="7.5" fill="none" stroke="${c}" stroke-width="1.8" stroke-dasharray="3 2"/>`,
    bell: `<path d="M12 4c-4 0-6 3-6 7v4l-2 2h16l-2-2v-4c0-4-2-7-6-7z" fill="${c}" ${s}/><circle cx="12" cy="19" r="2" fill="${c}"/>`,
    dash: `<path d="M4 15l8-9 2 4 6-3-8 10-2-4z" fill="${c}" ${s}/>`,
    ring: `<circle cx="12" cy="12" r="7" fill="none" stroke="${c}" stroke-width="2.5"/><circle cx="12" cy="12" r="2.5" fill="${c}"/>`,
    wake: `<path d="M4 15c3-6 7-6 10-2s5 2 6-4" stroke="${c}" stroke-width="2.5" fill="none"/><circle cx="18" cy="16" r="2.5" fill="${c}"/>`,
    spark: `<polygon points="12,2 14,9 22,12 14,15 12,22 10,15 2,12 10,9" fill="${c}" ${s}/>`,
    gong: `<circle cx="12" cy="12" r="7.5" fill="${c}" ${s}/><circle cx="12" cy="12" r="3" fill="#fff6d6"/>`,
    core: `<polygon points="12,3 20,12 12,21 4,12" fill="${c}" ${s}/><circle cx="12" cy="12" r="3" fill="#fff6d6"/>`,
    clapper: `<rect x="10" y="3" width="4" height="11" rx="2" fill="${c}" ${s}/><circle cx="12" cy="17" r="4" fill="${c}" ${s}/>`,
    flame: `<path d="M12 3c3 4 6 6 6 11a6 6 0 1 1-12 0c0-3 2-6 4-8 0 2 1 3 2 3z" fill="${c}" ${s}/>`,
    ward: `<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z" fill="${c}" ${s}/>`,
    anvil: `<path d="M4 9h16l-2 4h-3l2 6H7l2-6H5z" fill="${c}" ${s}/>`,
    magnet: `<path d="M7 5v8a5 5 0 0 0 10 0V5" stroke="${c}" stroke-width="3" fill="none"/>`,
    shield: `<polygon points="12,3 20,7 18,17 12,21 6,17 4,7" fill="${c}" ${s}/>`,
  };
  return `<svg viewBox="0 0 24 24" width="18" height="18">${m[r.g] || m.bell}</svg>`;
}
