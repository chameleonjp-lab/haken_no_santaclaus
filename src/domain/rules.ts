export const RULES_VERSION = 'santa-manual-v8'
export const SCENARIO_ID = 'christmas-blocks-v7'
export const THEFT_PENALTY = 70
export const ACCIDENT_PENALTY = 50
// Seconds the sleigh stops after a tower hit, then flies straight away from the wall before steering returns.
export const ACCIDENT_STUN = 0.4
export const STEER_AWAY = 0.8
// A new set of five orders can be drawn once per this many seconds of shift time.
export const REFRESH_COOLDOWN = 3
export const speedBonus = (seconds: number) => 3 * Math.max(0, 60 - Math.floor(seconds))
export const summonSeconds = (firstDepartureAt: number | null) => firstDepartureAt === null ? 1.6 : 1
export const boardingSeconds = (firstDepartureAt: number | null) => firstDepartureAt === null ? 2.4 : 1

export const ATTACK_SPEED = 1.3
// Start the faster enemy farther ahead so the hand only closes at the end of the approach.
export const STRIKE_DELAY = 2.2
export const ATTACK_END = STRIKE_DELAY + 1 / ATTACK_SPEED
export const LUNGE_DURATION = 0.5 / ATTACK_SPEED
