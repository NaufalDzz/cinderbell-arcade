// Core simulation constants, full-bleed bellfoundry arena bounds, 10-wave roster, and medal grades.
export const STAGE_W = 1280, STAGE_H = 800, DT = 1 / 60;
export const ARENA = { x: 18, y: 56, w: 1244, h: 692, get right() { return this.x + this.w; }, get bottom() { return this.y + this.h; }, get cx() { return this.x + this.w * 0.5; }, get cy() { return this.y + this.h * 0.5; } };
export const PALETTE = { obsidian: '#0e0b12', slate: '#1c1722', brass: '#e8a838', brassBright: '#ffd86b', ember: '#ff5e26', molten: '#ff9e2c', crimson: '#e0313d', cyan: '#42e0d2', ivory: '#f6edd8', ink: '#090b12' };
export const PLAYER_CFG = { radius: 13, drawRadius: 19, grazeRadius: 50, speed: 335, strikeRange: 96, strikeArc: Math.PI * 0.88, parryWindowFrames: 14, strikeActiveFrames: 12, strikeCooldownFrames: 20, inputBufferFrames: 6, dashDist: 148, dashFrames: 11, dashCooldownFrames: 52, invulnHitFrames: 75, chainDecayFrames: 210, maxLives: 3, maxChain: 99, maxHeat: 9.0 };
export const BELL_ANCHORS = [
  { id: 'bell_nw', label: 'NORTH-WEST BELL', rx: 0.21, ry: 0.25 },
  { id: 'bell_ne', label: 'NORTH-EAST BELL', rx: 0.79, ry: 0.25 },
  { id: 'bell_sc', label: 'GREAT ANVIL BELL', rx: 0.50, ry: 0.79 },
];
export const WAVES = [
  { wave: 1, title: 'Kindling Nave', spawns: [{ type: 'slag_beetle', count: 5 }, { type: 'quench_wisp', count: 3 }] },
  { wave: 2, title: 'Bronze Choir', spawns: [{ type: 'slag_beetle', count: 4 }, { type: 'cinder_mortar', count: 2 }, { type: 'spindle_turret', count: 2 }] },
  { wave: 3, title: 'Slag Conduit', boss: 'slag_warden', spawns: [{ type: 'slag_beetle', count: 3 }, { type: 'quench_wisp', count: 3 }] },
  { wave: 4, title: 'Twin Bellows Hall', spawns: [{ type: 'spindle_turret', count: 3 }, { type: 'bellows_twin', count: 2 }, { type: 'cinder_mortar', count: 2 }, { type: 'furnace_hound', count: 2 }] },
  { wave: 5, title: 'Anvil Crucible', spawns: [{ type: 'anvil_crusher', count: 2 }, { type: 'crucible_pot', count: 3 }, { type: 'spindle_turret', count: 2 }, { type: 'quench_wisp', count: 4 }] },
  { wave: 6, title: 'Clapper Sanctum', boss: 'clapper_colossus', spawns: [{ type: 'spindle_turret', count: 2 }, { type: 'anvil_crusher', count: 1 }, { type: 'furnace_hound', count: 2 }] },
  { wave: 7, title: 'Molten Spillway', spawns: [{ type: 'bellows_twin', count: 4 }, { type: 'furnace_hound', count: 3 }, { type: 'crucible_pot', count: 3 }] },
  { wave: 8, title: 'Iron Chorus', spawns: [{ type: 'anvil_crusher', count: 3 }, { type: 'spindle_turret', count: 3 }, { type: 'cinder_mortar', count: 3 }, { type: 'furnace_hound', count: 2 }] },
  { wave: 9, title: 'Eclipse Overdrive', boss: 'crucible_seraph', spawns: [{ type: 'bellows_twin', count: 2 }, { type: 'cinder_mortar', count: 2 }, { type: 'quench_wisp', count: 4 }] },
  { wave: 10, title: 'Grand Toll Overdrive', spawns: [{ type: 'anvil_crusher', count: 3 }, { type: 'bellows_twin', count: 4 }, { type: 'spindle_turret', count: 3 }, { type: 'furnace_hound', count: 3 }, { type: 'crucible_pot', count: 3 }] },
];
export const DEFAULT_LEADERBOARD = [
  { initials: 'BEL', score: 612400, wave: 8, grade: 'S' },
  { initials: 'CRU', score: 448900, wave: 6, grade: 'A' },
  { initials: 'SLG', score: 312500, wave: 5, grade: 'B+' },
  { initials: 'ANV', score: 184200, wave: 4, grade: 'B' },
  { initials: 'ASH', score: 96400, wave: 3, grade: 'C' },
];
export function medalGrade(s) {
  return s >= 820000 ? { code: 'S+', title: 'GRAND BELLSMITH' } : s >= 600000 ? { code: 'S', title: 'MASTER BELLSMITH' }
    : s >= 380000 ? { code: 'A', title: 'FOUNDRY WARDEN' } : s >= 180000 ? { code: 'B+', title: 'CRUCIBLE STRIKER' }
    : { code: 'B', title: 'APPRENTICE SMITH' };
}
