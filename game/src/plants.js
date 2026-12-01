// Sunpetal Acres — the gardening rules: planting, watering, growing,
// harvesting, the market and the day cycle. Pure functions over the state.
import {
  CROPS, CROP_ORDER, MOISTURE_DAYS, SEASON_DAYS, WATER_CAN_CAPACITY,
  WEATHER_CHANCE, WEEK_FAVOURITE,
} from './config.js';
import { bedIsEmpty, bedIsRipe } from './state.js';

export function currentWeek(day) { return Math.min(4, Math.floor((day - 1) / 7) + 1); }
export function weekFavourite(day) { return WEEK_FAVOURITE[currentWeek(day) - 1]; }
export function isFavourite(cropId, day) { return cropId === weekFavourite(day); }

// Plant the selected seed in an empty bed. Returns true when it worked.
export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bedIsEmpty(bed)) return false;
  const id = state.selectedSeed;
  if (state.seeds[id] <= 0) {
    state.message = `No ${CROPS[id].name} seeds left — buy more at the market.`;
    return false;
  }
  state.seeds[id] -= 1;
  state.beds[bedIndex] = { crop: id, age: 0, watered: 0 };
  state.message = `${CROPS[id].name} planted.${isFavourite(id, state.day) ? ' In-season favourite — double harvest!' : ''}`;
  return true;
}

// Water a bed: moisture carries for MOISTURE_DAYS days. The can refills
// every morning; an empty can must wait for the next day.
export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed) return false;
  if (bed.watered >= MOISTURE_DAYS) {
    state.message = 'That bed is already damp — save the water for a thirsty one.';
    return false;
  }
  if (state.canWater <= 0) {
    state.message = 'The watering can is empty — it refills at dawn.';
    return false;
  }
  state.canWater -= 1;
  bed.watered = MOISTURE_DAYS;
  state.message = 'Splish! The bed is nicely damp.';
  return true;
}

// Harvest a ripe bed: favourite crops in their week pay double.
export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || !bedIsRipe(bed)) return false;
  const id = bed.crop;
  const bonus = isFavourite(id, state.day) ? 2 : 1;
  state.harvest[id] += bonus;
  state.totalHarvested += bonus;
  state.beds[bedIndex] = { crop: null, age: 0, watered: bed.watered };
  state.message = `Harvested ${bonus} ${CROPS[id].name}${bonus > 1 ? ' (in-season double!)' : ''}. Sell it at the market.`;
  return true;
}

// Sell the whole harvest of one crop.
export function sellHarvest(state, cropId) {
  const count = state.harvest[cropId];
  if (count <= 0) return false;
  const earned = count * CROPS[cropId].sellPrice;
  state.coins += earned;
  state.totalEarned += earned;
  state.harvest[cropId] = 0;
  state.message = `Sold ${count} ${CROPS[cropId].name} for ${earned} coins.`;
  return true;
}

// Buy one seed of a crop.
export function buySeed(state, cropId) {
  const cost = CROPS[cropId].seedCost;
  if (state.coins < cost) {
    state.message = `Not enough coins for a ${CROPS[cropId].name} seed (${cost} coins).`;
    return false;
  }
  state.coins -= cost;
  state.seeds[cropId] += 1;
  state.message = `Bought a ${CROPS[cropId].name} seed for ${cost} coins.`;
  return true;
}

function pickWeather(random) {
  const r = random();
  if (r < WEATHER_CHANCE.rainy) return 'rainy';
  if (r < WEATHER_CHANCE.rainy + WEATHER_CHANCE.cloudy) return 'cloudy';
  return 'sunny';
}

// End the day: crops on damp beds grow one day; rain waters every bed;
// the can refills; the season may end.
export function endDay(state, random) {
  if (state.seasonDone) return;
  const grown = [];
  const stalled = [];
  for (const bed of state.beds) {
    if (bed.crop === null) continue;
    if (bed.watered > 0) {
      bed.age += 1;
      bed.watered -= 1;
      if (bedIsRipe(bed)) grown.push(CROPS[bed.crop].name);
    } else {
      stalled.push(CROPS[bed.crop].name);
    }
  }
  state.day += 1;
  state.canWater = WATER_CAN_CAPACITY;
  state.weather = pickWeather(random);
  if (state.weather === 'rainy') {
    for (const bed of state.beds) bed.watered = Math.max(bed.watered, MOISTURE_DAYS);
  }
  const bits = [];
  if (grown.length) bits.push(`${grown.length} crop${grown.length > 1 ? 's' : ''} ripened`);
  if (stalled.length) bits.push(`${stalled.length} thirsty crop${stalled.length > 1 ? 's' : ''} stalled`);
  if (state.weather === 'rainy') bits.push('rain watered every bed');
  state.dayLog.push({ day: state.day - 1, grown: grown.length, stalled: stalled.length });
  if (state.day > SEASON_DAYS) {
    state.seasonDone = true;
    state.message = `Season over! You harvested ${state.totalHarvested} crops and earned ${state.totalEarned} coins. Press R to start a new season.`;
  } else {
    state.message = `Day ${state.day} — ${state.weather}. ${bits.join('; ') || 'A quiet night in the garden.'}`;
  }
}

export function restartSeason(state) {
  // Reset in place so the game loop keeps holding the same state object.
  const seedCounts = {};
  const harvestCounts = {};
  for (const id of CROP_ORDER) { seedCounts[id] = CROPS[id].startSeeds; harvestCounts[id] = 0; }
  state.day = 1; state.coins = 40; state.weather = 'sunny'; state.canWater = WATER_CAN_CAPACITY;
  state.beds = state.beds.map(() => ({ crop: null, age: 0, watered: 0 }));
  state.seeds = seedCounts; state.harvest = harvestCounts;
  state.selectedSeed = 'amberoot'; state.tool = 'water';
  state.message = 'A new season begins! Pick a seed, plant it, water it.';
  state.dayLog = []; state.seasonDone = false; state.totalHarvested = 0; state.totalEarned = 0;
}
