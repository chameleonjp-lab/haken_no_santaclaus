// Verified by the route upper bound and the 294-delivery replay in shift-maximum.test.ts.
export const shiftMaximum = 86_316
export const highestAwardAt = shiftMaximum - 800
export function awardIndex(score: number) {
  return Math.min(99, Math.floor(Math.max(0, score) * 99 / highestAwardAt))
}
