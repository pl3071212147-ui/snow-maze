// Seeded random numbers, so a maze can be reproduced from its seed
// (the screenshot shots use fixed seeds; normal play seeds from the clock).

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    // mulberry32
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedFromQuery(search) {
  const params = new URLSearchParams(search);
  const seed = Number(params.get('seed'));
  return Number.isFinite(seed) && seed > 0 ? Math.floor(seed) : null;
}
