// 16 combinatorial Forge Relics across 4 Forge Sets (RESONANCE, QUICKSILVER, CRUCIBLE, AEGIS) with 2pc/3pc bonuses.
export const FORGE_SETS = {
  resonance: { id: 'resonance', name: 'RESONANCE', color: '#ffd86b', b2: 'Chain arcs +1 Bell', b3: 'Waves shatter +40% wider & +12% Toll' },
  quicksilver: { id: 'quicksilver', name: 'QUICKSILVER', color: '#42e0d2', b2: '+1 Dash & Graze +14px', b3: 'Dash cools Molten Lanes & ×2 Graze' },
  crucible: { id: 'crucible', name: 'CRUCIBLE', color: '#ff6e30', b2: '-20% Strike CD & slow decay', b3: 'Every 3rd strike rings mini-bell wave' },
  aegis: { id: 'aegis', name: 'AEGIS', color: '#8db4ff', b2: 'Block 1 hit/wave & +25% dmg', b3: 'Parry pulls all ingots & +15% Ward' },
};

const RAW = [
  ['split_chime', 'resonance', 'Split Chime', 'Parry bolts split ×2', '#ffd86b', 'split'],
  ['harmonic_bridge', 'resonance', 'Harmonic Bridge', '+45% Bell lightning dmg', '#ffe680', 'arc'],
  ['echo_parry', 'resonance', 'Echo Parry', '+4f Parry window, +25% spd', '#fff0a6', 'echo'],
  ['bell_chorus', 'resonance', 'Bell Chorus', 'Toll Super rings twice', '#f7c548', 'bell'],
  ['quicksilver_dash', 'quicksilver', 'Quicksilver Dash', '+1 Dash pip, -28% CD', '#42e0d2', 'dash'],
  ['brass_focus', 'quicksilver', 'Brass Focus', 'Graze ring +16px, +50% heat', '#64d2ff', 'ring'],
  ['molten_wake', 'quicksilver', 'Molten Wake', 'Dash leaves cooling sparks', '#47f0c4', 'wake'],
  ['spark_siphon', 'quicksilver', 'Spark Siphon', 'Graze refills +4% Toll', '#7de8ff', 'spark'],
  ['aftershock_gong', 'crucible', 'Aftershock Gong', '3rd strike emits gong', '#ff7034', 'gong'],
  ['furnace_core', 'crucible', 'Furnace Core', 'Chain decays 45% slower', '#f24b2c', 'core'],
  ['overclock_clapper', 'crucible', 'Overclock Clapper', '-22% swing CD, +15% Toll', '#ffa834', 'clapper'],
  ['slag_temper', 'crucible', 'Slag Temper', '+40% shatter spark score', '#ff8a3d', 'flame'],
  ['amber_ward', 'aegis', 'Amber Ward', 'Blocks 1 hit per wave', '#9bc0ff', 'ward'],
  ['iron_resolve', 'aegis', 'Iron Resolve', '+35% strike dmg & wider arc', '#85a6db', 'anvil'],
  ['magnetic_ingot', 'aegis', 'Magnetic Ingot', 'Ingots pull ×2.6, +35% gold', '#b4ceff', 'magnet'],
  ['quench_plating', 'aegis', 'Quench Plating', 'Molten burn grace +0.5s', '#70d0ff', 'shield'],
];
export const RELICS = RAW.map(([id, set, name, short, color, g]) => ({ id, set, name, short, color, g }));
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function computeSetCounts(held) {
  const c = { resonance: 0, quicksilver: 0, crucible: 0, aegis: 0 };
  for (const id of held) { const r = RELIC_BY_ID[id]; if (r) c[r.set]++; }
  return c;
}

export function computeRelicMods(held, wm = null) {
  const has = (id) => held.includes(id), sets = computeSetCounts(held);
  const activeBonuses = Object.entries(FORGE_SETS).flatMap(([k, s]) => sets[k] >= 3 ? [{ set: k, tier: '3/3', text: s.b3 }] : sets[k] >= 2 ? [{ set: k, tier: '2/3', text: s.b2 }] : []);
  return {
    sets, activeBonuses, splitChime: has('split_chime'), chainBellBonus: sets.resonance >= 2 ? 1 : 0,
    waveRadiusMult: (sets.resonance >= 3 ? 1.4 : 1) * (wm?.waveRadiusMult || 1), waveTollBonus: sets.resonance >= 3 ? 12 : 0,
    harmonicDmgMult: has('harmonic_bridge') ? 1.45 : 1, parryBonusFrames: has('echo_parry') ? 4 : 0,
    boltSpeedMult: has('echo_parry') ? 1.25 : 1, bellChorus: has('bell_chorus'),
    maxDashPips: 2 + (has('quicksilver_dash') ? 1 : 0) + (sets.quicksilver >= 2 ? 1 : 0), dashCdScale: has('quicksilver_dash') ? 0.72 : 1,
    grazeBonusPx: (has('brass_focus') ? 16 : 0) + (sets.quicksilver >= 2 ? 14 : 0),
    grazeHeatScale: (has('brass_focus') ? 1.5 : 1) * (sets.quicksilver >= 3 ? 1.35 : 1) * (wm?.grazeHeatMult || 1),
    dashCoolsSlag: has('molten_wake') || sets.quicksilver >= 3, sparkSiphon: has('spark_siphon') ? 4 : 0,
    aftershockGong: has('aftershock_gong') || sets.crucible >= 3, chainDecayScale: (has('furnace_core') ? 1.45 : 1) * (sets.crucible >= 2 ? 1.35 : 1),
    strikeCdScale: (has('overclock_clapper') ? 0.78 : 1) * (sets.crucible >= 2 ? 0.8 : 1), bellGainMult: has('overclock_clapper') ? 1.15 : 1,
    shatterScoreMult: has('slag_temper') ? 1.4 : 1, amberWard: has('amber_ward') || sets.aegis >= 2,
    strikeDmgMult: (has('iron_resolve') ? 1.35 : 1) * (sets.aegis >= 2 ? 1.25 : 1), strikeArcBonus: has('iron_resolve') ? 0.32 : 0,
    magnetMult: (has('magnetic_ingot') ? 2.6 : 1) * (sets.aegis >= 3 ? 2 : 1), ingotBonus: has('magnetic_ingot') ? 1.35 : 1,
    slagGraceFrames: has('quench_plating') ? 32 : 8,
  };
}

export function relicIconSvg(r) {
  const c = r.color || '#ffd86b', s = 'stroke="#0b0e16" stroke-width="1.5"', f = `fill="${c}" ${s}`, st = `stroke="${c}" stroke-width="2.5" fill="none"`;
  const m = {
    split: `<path d="M4 12h7l6-6M11 12l6 6" ${st}/><circle cx="5" cy="12" r="3" ${f}/>`,
    arc: `<path d="M4 17l5-7 3 3 8-9" ${st}/><circle cx="20" cy="4" r="2.5" fill="${c}"/>`,
    echo: `<circle cx="12" cy="12" r="3.5" ${f}/><circle cx="12" cy="12" r="7.5" fill="none" stroke="${c}" stroke-width="1.8" stroke-dasharray="3 2"/>`,
    bell: `<path d="M12 4c-4 0-6 3-6 7v4l-2 2h16l-2-2v-4c0-4-2-7-6-7z" ${f}/><circle cx="12" cy="19" r="2" fill="${c}"/>`,
    dash: `<path d="M4 15l8-9 2 4 6-3-8 10-2-4z" ${f}/>`,
    ring: `<circle cx="12" cy="12" r="7" ${st}/><circle cx="12" cy="12" r="2.5" fill="${c}"/>`,
    wake: `<path d="M4 15c3-6 7-6 10-2s5 2 6-4" ${st}/><circle cx="18" cy="16" r="2.5" fill="${c}"/>`,
    spark: `<polygon points="12,2 14,9 22,12 14,15 12,22 10,15 2,12 10,9" ${f}/>`,
    gong: `<circle cx="12" cy="12" r="7.5" ${f}/><circle cx="12" cy="12" r="3" fill="#fff6d6"/>`,
    core: `<polygon points="12,3 20,12 12,21 4,12" ${f}/><circle cx="12" cy="12" r="3" fill="#fff6d6"/>`,
    clapper: `<rect x="10" y="3" width="4" height="11" rx="2" ${f}/><circle cx="12" cy="17" r="4" ${f}/>`,
    flame: `<path d="M12 3c3 4 6 6 6 11a6 6 0 1 1-12 0c0-3 2-6 4-8 0 2 1 3 2 3z" ${f}/>`,
    ward: `<path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z" ${f}/>`,
    anvil: `<path d="M4 9h16l-2 4h-3l2 6H7l2-6H5z" ${f}/>`,
    magnet: `<path d="M7 5v8a5 5 0 0 0 10 0V5" stroke="${c}" stroke-width="3" fill="none"/>`,
    shield: `<polygon points="12,3 20,7 18,17 12,21 6,17 4,7" ${f}/>`,
  };
  return `<svg viewBox="0 0 24 24" width="18" height="18">${m[r.g] || m.bell}</svg>`;
}
