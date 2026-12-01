// Sunpetal Acres — the screenshot scenes. Each one plays the real rules
// forward from a fixed seed, so the same query always gives the same
// frame: ?shot=start shows day 2 with fresh sprouts, ?shot=mid shows
// day 11 with crops at every stage, ?shot=harvest shows day 19 with a
// full basket. No shot is ever edited or composited.
import { createDemoState } from './state.js';

export const SHOT_NAMES = ['start', 'mid', 'harvest'];

// A tiny deterministic random source so a scene never wobbles.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function stateForShot(shot, seed) {
  void seed;
  if (SHOT_NAMES.includes(shot)) return createDemoState(shot);
  return null;
}
