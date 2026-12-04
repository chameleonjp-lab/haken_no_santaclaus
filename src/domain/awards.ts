// The six-minute circuit in shift-benchmark.test.ts sets a provisional title threshold.
export const referenceShiftScore = 36_572
export const highestAwardAt = referenceShiftScore - 2_000

// Anchor an ordinary seven-delivery shift at title 50; keep the upper tiers for longer streaks.
const milestones = [[0, 0], [49, 1345], [79, 4500], [89, 12000], [99, highestAwardAt]]
export const awardThresholds = Array.from({ length: 100 }, (_, i) => {
  const end = milestones.findIndex(([rank]) => rank >= i)
  if (!end) return 0
  const [a, lo] = milestones[end - 1], [b, hi] = milestones[end]
  return lo + Math.ceil((i - a) * (hi - lo) / (b - a))
})
export function awardIndex(score: number) {
  const next = awardThresholds.findIndex(minimum => minimum > score)
  return next < 0 ? 99 : Math.max(0, next - 1)
}
export function pointsToNextAward(score: number) {
  const next = awardThresholds[awardIndex(score) + 1]
  return next === undefined ? null : next - score
}
