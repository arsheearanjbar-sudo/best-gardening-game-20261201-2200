// Sunpetal Acres — mouse and keyboard input. Clicks hit beds, tool
// buttons, seed rows, sell buttons and End Day; keys 1-5 pick seeds,
// Space ends the day, M mutes, R restarts a finished season.
import { CROPS, CROP_ORDER } from './config.js';
import { bedRect, endDayButton, harvestRows, LAYOUT, seedRows, toolButtons } from './render.js';
import { buySeed, endDay, harvestBed, plantSeed, restartSeason, sellHarvest, waterBed } from './plants.js';
import { bedIsRipe } from './state.js';

function pointIn(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function bedAt(x, y) {
  for (let i = 0; i < 12; i++) {
    if (pointIn(x, y, bedRect(i))) return i;
  }
  return -1;
}

export function mouseInGarden(x, y) {
  const g = LAYOUT.garden;
  return x >= g.x && x <= g.x + g.w && y >= g.y && y <= g.y + g.h;
}

// One click at canvas coordinates (x, y). Returns the sound to play:
// 'plant' | 'water' | 'harvest' | 'coin' | 'newDay' | 'error' | null.
export function handleClick(state, audio, x, y, random) {
  if (state.seasonDone) return null;
  // End Day button.
  if (pointIn(x, y, endDayButton())) {
    endDay(state, random);
    return 'newDay';
  }
  // Tool buttons.
  for (const b of toolButtons()) {
    if (pointIn(x, y, b)) {
      state.tool = b.id;
      state.message = b.id === 'water'
        ? 'Watering can in hand — click a bed to water it.'
        : b.id === 'plant'
          ? 'Planting mode — click an empty bed to sow the picked seed.'
          : 'Harvest mode — click a ripe bed to gather it.';
      return null;
    }
  }
  // Seed rows: pick the seed; the BUY corner buys one.
  for (const row of seedRows(state)) {
    if (pointIn(x, y, row)) {
      const buy = { x: row.x + row.w - 78, y: row.y + 3, w: 72, h: 22 };
      if (pointIn(x, y, buy)) {
        return buySeed(state, row.id) ? 'coin' : 'error';
      }
      state.selectedSeed = row.id;
      state.tool = 'plant';
      state.message = `${CROPS[row.id].name} picked — ${CROPS[row.id].blurb}`;
      return null;
    }
  }
  // Harvest rows: the SELL corner sells that crop.
  for (const row of harvestRows(state)) {
    if (pointIn(x, y, row)) {
      const sell = { x: row.x + row.w - 78, y: row.y + 1, w: 72, h: 16 };
      if (pointIn(x, y, sell) && state.harvest[row.id] > 0) {
        return sellHarvest(state, row.id) ? 'coin' : 'error';
      }
      return null;
    }
  }
  // A bed: the tool in hand decides the action.
  const bedIndex = bedAt(x, y);
  if (bedIndex >= 0) {
    const bed = state.beds[bedIndex];
    if (state.tool === 'water') {
      return waterBed(state, bedIndex) ? 'water' : 'error';
    }
    if (state.tool === 'plant') {
      if (bed.crop !== null) {
        state.message = 'That bed is already planted — pick another one.';
        return 'error';
      }
      return plantSeed(state, bedIndex) ? 'plant' : 'error';
    }
    if (state.tool === 'harvest') {
      if (!bedIsRipe(bed)) {
        state.message = 'Not ripe yet — water it and wait for the sun.';
        return 'error';
      }
      return harvestBed(state, bedIndex) ? 'harvest' : 'error';
    }
  }
  return null;
}

// Keyboard. Returns the sound to play, like handleClick.
export function handleKey(state, audio, key, random) {
  const k = key.toLowerCase();
  if (k === 'r' && state.seasonDone) {
    restartSeason(state);
    return 'newDay';
  }
  if (state.seasonDone) return null;
  if (k === ' ') {
    endDay(state, random);
    return 'newDay';
  }
  if (k === 'm') {
    audio.setMuted(!audio.muted);
    state.message = audio.muted ? 'Music muted. Press M to bring it back.' : 'Music on — a gentle tune for the garden.';
    return null;
  }
  if (k === 'w') { state.tool = 'water'; state.message = 'Watering can in hand.'; return null; }
  if (k === 'h') { state.tool = 'harvest'; state.message = 'Harvest mode.'; return null; }
  if (k === 'p') { state.tool = 'plant'; state.message = 'Planting mode.'; return null; }
  const crop = CROP_ORDER.find((id) => CROPS[id].key === k);
  if (crop) {
    state.selectedSeed = crop;
    state.tool = 'plant';
    state.message = `${CROPS[crop].name} picked — ${CROPS[crop].blurb}`;
  }
  return null;
}
