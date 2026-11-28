/**
 * Deterministic Mulberry32 run-seed PRNG with idempotent 4-digit seed normalization.
 */

export const DEFAULT_RUN_SEED = 1127;

export function normalizeSeed(raw) {
  const n = Number.parseInt(String(raw ?? DEFAULT_RUN_SEED), 10);
  if (!Number.isFinite(n) || n <= 0) return DEFAULT_RUN_SEED;
  if (n >= 1000 && n <= 9999) return n;
  return (Math.abs(n) % 9000) + 1000;
}

export class SeededRng {
  constructor(seed = DEFAULT_RUN_SEED) {
    this.seed = normalizeSeed(seed);
    this.state = this.seed;
  }
  reset(seed = this.seed) {
    this.seed = normalizeSeed(seed);
    this.state = this.seed;
  }
  next() {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  int(min, max) { return min + Math.floor(this.next() * (max - min + 1)); }
}
