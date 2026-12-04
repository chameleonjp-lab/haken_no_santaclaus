// Thresholds come from tools/playtest/calibrate.ts (30 order streams per style and reindeer, rules v8).
// Players who take orders as they come scored a median of 3,700–5,900 and never above 6,800.
// Players who pick the nearest roofs and dodge every attack scored a median of 7,100–8,300 and a p90 near 9,000.
export const highestAwardAt = 9_000

// Ordinary shifts land in the middle titles; the last ten titles separate near-perfect routes.
const milestones = [[0, 0], [29, 2000], [49, 4500], [69, 6300], [89, 8200], [99, highestAwardAt]]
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
