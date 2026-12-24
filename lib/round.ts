export function round(n: number) {
  if (Math.abs(n) >= Number.MAX_SAFE_INTEGER / 100) return n;
  const cents = Math.abs(n) * 100;
  const halfway = Math.floor(cents) + 0.5;
  // Recover a half cent displaced by floating-point arithmetic.
  const nearHalf = Math.abs(cents - halfway) <= Math.min(0.25, Number.EPSILON * cents);
  const magnitude = Math.round(nearHalf ? halfway : cents) / 100;
  return magnitude === 0 ? 0 : Math.sign(n) * magnitude;
}
