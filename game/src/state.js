// Sunpetal Acres — the game state: beds, inventories, day and season.
// A bed is { crop, age, watered } where age counts watered days grown.
// State is plain data; the rules in plants.js read and change it.
import {
  BED_COUNT, CROPS, CROP_ORDER, START_COINS, START_DAY, WATER_CAN_CAPACITY,
} from './config.js';

export function createFreshState() {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i++) beds.push({ crop: null, age: 0, watered: 0 });
  const seeds = {};
  const harvest = {};
  for (const id of CROP_ORDER) {
    seeds[id] = CROPS[id].startSeeds;
    harvest[id] = 0;
  }
  return {
    day: START_DAY,
    coins: START_COINS,
    weather: 'sunny',
    canWater: WATER_CAN_CAPACITY,
    beds,
    seeds,
    harvest,
    selectedSeed: 'amberoot',
    tool: 'water', // 'water' | 'plant' | 'harvest'
    message: 'Welcome to Sunpetal Acres! Pick a seed, plant it, water it.',
    messageAge: 0,
    dayLog: [],
    seasonDone: false,
    totalHarvested: 0,
    totalEarned: 0,
  };
}

// A bed with a crop at each visible stage, for the screenshot scenes.
export function createDemoState(stage) {
  const s = createFreshState();
  const plan = {
    start: [
      ['amberoot', 0, 1], ['dewberry', 0, 1], [null, 0, 0], ['amberoot', 1, 1],
      ['emberberry', 0, 2], [null, 0, 0], ['dewberry', 1, 1], ['amberoot', 2, 1],
      [null, 0, 0], ['moonmelon', 0, 1], ['emberberry', 2, 2], [null, 0, 0],
    ],
    mid: [
      ['amberoot', 2, 1], ['dewberry', 2, 2], ['goldgourd', 1, 2], ['emberberry', 3, 1],
      ['moonmelon', 3, 2], ['dewberry', 3, 1], ['amberoot', 1, 1], ['goldgourd', 3, 2],
      ['emberberry', 4, 1], ['moonmelon', 5, 1], ['dewberry', 1, 0], ['goldgourd', 5, 2],
    ],
    harvest: [
      ['amberoot', 2, 0], ['moonmelon', 5, 1], ['goldgourd', 6, 1], ['emberberry', 4, 1],
      ['dewberry', 3, 1], ['amberoot', 2, 1], ['moonmelon', 5, 0], ['goldgourd', 6, 1],
      ['emberberry', 4, 0], ['dewberry', 3, 1], ['amberoot', 2, 1], ['moonmelon', 5, 1],
    ],
  }[stage] || [];
  plan.forEach(([crop, age, watered], i) => {
    if (crop) s.beds[i] = { crop, age, watered };
  });
  if (stage === 'mid') {
    s.day = 11;
    s.coins = 128;
    s.seeds = { amberoot: 3, dewberry: 5, emberberry: 2, moonmelon: 1, goldgourd: 2 };
    s.harvest = { amberoot: 9, dewberry: 6, emberberry: 4, moonmelon: 2, goldgourd: 1 };
    s.totalHarvested = 22;
    s.totalEarned = 214;
    s.message = 'Day 11 — the moonmelons are nearly ripe. Keep the beds damp!';
  } else if (stage === 'harvest') {
    s.day = 19;
    s.coins = 312;
    s.seeds = { amberoot: 8, dewberry: 4, emberberry: 6, moonmelon: 3, goldgourd: 2 };
    s.harvest = { amberoot: 21, dewberry: 14, emberberry: 9, moonmelon: 6, goldgourd: 3 };
    s.totalHarvested = 53;
    s.totalEarned = 587;
    s.message = 'Day 19 — a golden harvest! Click ripe crops to gather them.';
  } else {
    s.day = 2;
    s.message = 'Day 2 — seeds are in. Water every bed, then end the day.';
  }
  return s;
}

export function bedIsEmpty(bed) { return bed.crop === null; }
export function bedIsRipe(bed) {
  return bed.crop !== null && bed.age >= CROPS[bed.crop].days;
}
// Growth stage 0 seed, 1 sprout, 2 growing, 3 ripe.
export function bedStage(bed) {
  if (bed.crop === null) return -1;
  if (bedIsRipe(bed)) return 3;
  const frac = bed.age / CROPS[bed.crop].days;
  return frac < 0.34 ? 0 : frac < 0.67 ? 1 : 2;
}
