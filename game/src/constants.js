// Core simulation constants, arena bounds, enemy archetypes, boss definitions, and wave tables.

export const STAGE_W = 1280;
export const STAGE_H = 800;
export const DT = 1 / 60;

export const ARENA = {
  x: 218, y: 74, w: 844, h: 652,
  get right() { return this.x + this.w; },
  get bottom() { return this.y + this.h; },
  get cx() { return this.x + this.w * 0.5; },
  get cy() { return this.y + this.h * 0.5; },
};

export const PALETTE = {
  ink: '#151822', ivory: '#f8f0dc', vermilion: '#d94426',
  brass: '#e5a432', teal: '#38b5a6', gold: '#ffd659', crimson: '#c42b2f',
};

export const PLAYER_CFG = {
  radius: 14, grazeRadius: 44, speed: 315, strikeRange: 84, strikeArc: Math.PI * 0.82,
  parryWindowFrames: 12, strikeActiveFrames: 11, strikeCooldownFrames: 21, inputBufferFrames: 6,
  dashDist: 132, dashFrames: 11, dashCooldownFrames: 56, invulnHitFrames: 75,
  chainDecayFrames: 200, maxLives: 3, maxChain: 24, maxRisk: 8.0,
};

export const ENEMY_SPECS = {
  slag_beetle: { id: 'slag_beetle', name: 'Slag Beetle', color: '#c96a2b', accent: '#ffcf5c', hp: 36, radius: 16, speed: 112, score: 260, tip: 'Parry dart or sweep pack' },
  cinder_mortar: { id: 'cinder_mortar', name: 'Cinder Mortar', color: '#52657e', accent: '#e6582e', hp: 54, radius: 19, speed: 52, score: 420, tip: 'Parry lobbed shell early' },
  spindle_turret: { id: 'spindle_turret', name: 'Spindle Turret', color: '#d49a35', accent: '#3bb8a8', hp: 68, radius: 21, speed: 36, score: 520, tip: 'Graze spokes ×2, parry lead' },
  quench_wisp: { id: 'quench_wisp', name: 'Quench Wisp', color: '#59b5ff', accent: '#f6eed9', hp: 28, radius: 14, speed: 124, score: 280, tip: 'Wide strike clears flock' },
  anvil_crusher: { id: 'anvil_crusher', name: 'Anvil Crusher', color: '#3f4a5c', accent: '#f0b840', hp: 110, radius: 24, speed: 62, score: 760, armored: true, tip: 'Parry bolt cracks armor!' },
  bellows_twin: { id: 'bellows_twin', name: 'Bellows Twin', color: '#c94040', accent: '#f0b840', hp: 64, radius: 19, speed: 68, score: 580, tip: 'Dash beam, break 1 twin' },
  crucible_splitter: { id: 'crucible_splitter', name: 'Crucible Pot', color: '#e86f2c', accent: '#fff1b5', hp: 52, radius: 19, speed: 78, score: 460, tip: 'Parry-kill stops split' },
  furnace_hound: { id: 'furnace_hound', name: 'Furnace Hound', color: '#714b63', accent: '#ffae38', hp: 58, radius: 17, speed: 98, score: 540, tip: 'Parry lunge to bowl foes' },
};

export const BOSS_SPECS = {
  twin_colossus: { id: 'twin_colossus', wave: 3, name: 'TWIN BELLOWS COLOSSUS', hp: 760, radius: 44, score: 8500, phases: ['IGNITION TETHER', 'FORGE BARRAGE', 'OVERPRESSURE'], weakTip: 'Parry Molten Orbs to crack Bellows Core (×2.5 DMG)' },
  iron_kilnmaster: { id: 'iron_kilnmaster', wave: 6, name: 'THE IRON KILNMASTER', hp: 1150, radius: 52, score: 14500, phases: ['ANVIL VOLLEY', 'CROSS-BEAM KILN', 'MELTDOWN TOLL'], weakTip: 'Cracked by Parried Bolts (×2.5 DMG) · Dash beams' },
  great_crucible: { id: 'great_crucible', wave: 9, name: 'THE GREAT CRUCIBLE', hp: 1520, radius: 56, score: 22000, phases: ['RESONANCE RING', 'FOUR CLAPPERS', 'GRAND TEMPER'], weakTip: 'Reflect Bell Orbs to shatter Crown (×2.5 DMG)' },
};

export const WAVES = [
  { wave: 1, title: 'Kindling Courtyard', spawns: [{ type: 'slag_beetle', count: 5 }, { type: 'quench_wisp', count: 3 }] },
  { wave: 2, title: 'Mortar Foundry', spawns: [{ type: 'slag_beetle', count: 4 }, { type: 'cinder_mortar', count: 2 }, { type: 'spindle_turret', count: 2 }] },
  { wave: 3, title: 'Twin Bellows Gate', boss: 'twin_colossus', spawns: [{ type: 'slag_beetle', count: 3 }, { type: 'quench_wisp', count: 3 }] },
  { wave: 4, title: 'Geometric Crucible', spawns: [{ type: 'spindle_turret', count: 3 }, { type: 'bellows_twin', count: 2 }, { type: 'cinder_mortar', count: 2 }, { type: 'furnace_hound', count: 2 }] },
  { wave: 5, title: 'Anvil Line', spawns: [{ type: 'anvil_crusher', count: 2 }, { type: 'crucible_splitter', count: 3 }, { type: 'spindle_turret', count: 2 }, { type: 'quench_wisp', count: 4 }] },
  { wave: 6, title: 'Kilnmaster Sanctum', boss: 'iron_kilnmaster', spawns: [{ type: 'spindle_turret', count: 2 }, { type: 'anvil_crusher', count: 1 }, { type: 'slag_beetle', count: 3 }] },
  { wave: 7, title: 'Molten Spillway', spawns: [{ type: 'bellows_twin', count: 4 }, { type: 'furnace_hound', count: 3 }, { type: 'crucible_splitter', count: 3 }] },
  { wave: 8, title: 'Iron Chorus', spawns: [{ type: 'anvil_crusher', count: 3 }, { type: 'spindle_turret', count: 3 }, { type: 'cinder_mortar', count: 3 }, { type: 'furnace_hound', count: 2 }] },
  { wave: 9, title: 'The Great Belfry', boss: 'great_crucible', spawns: [{ type: 'bellows_twin', count: 2 }, { type: 'cinder_mortar', count: 2 }, { type: 'quench_wisp', count: 4 }] },
  { wave: 10, title: 'Final Toll Overdrive', spawns: [{ type: 'anvil_crusher', count: 3 }, { type: 'bellows_twin', count: 4 }, { type: 'spindle_turret', count: 3 }, { type: 'furnace_hound', count: 3 }, { type: 'crucible_splitter', count: 3 }] },
];

export const DEFAULT_LEADERBOARD = [
  { initials: 'KIL', score: 446315, wave: 8 },
  { initials: 'BRZ', score: 318900, wave: 6 },
  { initials: 'SLG', score: 214450, wave: 5 },
  { initials: 'CLG', score: 138200, wave: 4 },
  { initials: 'ASH', score: 84600, wave: 3 },
];

export function scoreRank(s) { return s >= 450000 ? 'S' : s >= 280000 ? 'A' : s >= 150000 ? 'B' : s >= 70000 ? 'C' : 'D'; }
