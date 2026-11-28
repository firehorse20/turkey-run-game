// Every tuning number and colour in one place. The view is a fixed 1280x720 logical area;
// the renderer scales it to the window, and the camera scrolls across each stage's length,
// so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** One metre of the HUD's distance is this many world pixels. */
export const PX_PER_METRE = 50;

export const PLAYER = {
  width: 56,
  height: 58,
  walkSpeed: 330,
  sprintSpeed: 520,
  jumpVelocity: 820,
  gravity: 2300,
  staminaMax: 100,
  sprintDrain: 22,
  staminaRegen: 30,
  invulnerable: 2,
};

export const LIVES = 3;

/** The farmer: patrols until he spots the turkey, then chases; loses it behind hay. */
export const FARMER = {
  width: 64,
  height: 96,
  patrolSpeed: 150,
  chaseSpeed: 375,
  chasePerStage: 22,
  searchSpeed: 210,
  sightRange: 540,
  catchDistance: 48,
  alertRise: 1.6,
  alertFall: 0.7,
  chaseThreshold: 0.35,
};

/** Three stages: farmyard, barn, kitchen. Each is a run to the gate at its far end. */
export const STAGES = [
  { name: 'FARMYARD', length: 4200, farmerBoost: 0, knives: 0, ovens: 0, traps: 0, fences: 6, bales: 3, corn: 10, feathers: 2 },
  { name: 'THE BARN', length: 4600, farmerBoost: 1, knives: 0, ovens: 0, traps: 5, fences: 5, bales: 5, corn: 10, feathers: 2 },
  { name: 'THE KITCHEN', length: 5000, farmerBoost: 2, knives: 4, ovens: 3, traps: 2, fences: 4, bales: 2, corn: 10, feathers: 3 },
];

export const SCORE = { metre: 0.2, corn: 10, feather: 50, stage: 250, escaped: 500, hit: -25 };

export const PALETTE = {
  skyDay: ['#f7c873', '#f2a65e'],
  skyDusk: ['#e88a5a', '#7d4a6e'],
  skyNight: ['#2c2a4a', '#14122b'],
  groundFarm: '#7a5a34',
  groundBarn: '#5d4630',
  groundKitchen: '#8a7f74',
  panel: 'rgba(20, 16, 10, 0.72)',
  text: '#fff7e8',
  muted: '#d8c9a8',
  accent: '#e5534b',
  gold: '#f2c94c',
  turkey: '#8a5230',
  turkeyDark: '#5f3a20',
  tail: ['#a0522d', '#d2691e', '#e8a33c', '#7a3b1e'],
  wattle: '#e5534b',
  farmerShirt: '#c0392b',
  farmerOveralls: '#3a5a8c',
  farmerHat: '#d9b36c',
  hay: '#d9a441',
  barrel: '#6e4a24',
  oven: '#3c3f4a',
  ovenGlow: '#ff7a2a',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#5a2d16',
  gate: '#2f6b33',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-run.best';
