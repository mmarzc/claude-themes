// The choices a person can make besides the theme, each as the options a list shows.
import type { Clarity, Opening, Rpm } from '../types'

export type Option<T extends string> = { value: T; label: string }

// ------------------------------------------------------------------ volume
const VOLUMES: readonly { value: string; label: string; level: number }[] = [
  { value: 'quiet', label: 'Quiet', level: 0.35 },
  { value: 'medium', label: 'Medium', level: 0.6 },
  { value: 'loud', label: 'Loud', level: 0.85 },
  { value: 'full', label: 'Full', level: 1 },
]

/** The sound list: off, or a volume. */
export const SOUND_OPTIONS: readonly Option<string>[] = [{ value: 'off', label: 'Off' }, ...VOLUMES.map(({ value, label }) => ({ value, label }))]

/** The volume step nearest a level, for one saved by an older version or out of range. */
export const volumeStep = (level: number) =>
  VOLUMES.reduce((best, each) => (Math.abs(each.level - level) < Math.abs(best.level - level) ? each : best), VOLUMES[VOLUMES.length - 1]!)

export const levelOf = (value: string): number | undefined => VOLUMES.find(each => each.value === value)?.level

// ------------------------------------------------------------------ scene strength
/**
 * How strongly the scene shows behind the chat: `lane` is how far the picture fades behind the
 * chat column (a factor on the theme's own), and the glass is the app's frosted panels over it.
 */
export const CLARITY: Readonly<Record<Clarity, { label: string; lane: (own: number) => number; blur: number; opacity: number }>> = {
  vivid: { label: 'Vivid', lane: own => own * 0.72, blur: 8, opacity: 0.2 },
  balanced: { label: 'Balanced', lane: own => own, blur: 12, opacity: 0.32 },
  calm: { label: 'Calm', lane: own => Math.max(own, 0.96), blur: 20, opacity: 0.56 },
}
export const isClarity = (value: unknown): value is Clarity => typeof value === 'string' && Object.hasOwn(CLARITY, value)
export const CLARITY_OPTIONS = (Object.keys(CLARITY) as Clarity[]).map(value => ({ value, label: CLARITY[value].label }))

// ------------------------------------------------------------------ rotation
const MINUTES: Readonly<Record<Rpm, number>> = { 0: 0, 33: 10, 45: 6, 78: 2 }
const SPEEDS: readonly Rpm[] = [0, 33, 45, 78]

/** How many minutes a theme stays at this setting, or 0 when it is never changed. */
export const minutesOf = (speed: Rpm): number => MINUTES[speed]
export const isSpeed = (value: unknown): value is Rpm => SPEEDS.some(speed => speed === value)
/** The setting for a number of minutes (10, 6 or 2), if there is one. */
export const speedFor = (minutes: number): Rpm | undefined => SPEEDS.find(speed => speed !== 0 && MINUTES[speed] === minutes)
export const ROTATE_OPTIONS = SPEEDS.map(speed => ({ value: String(speed), label: speed === 0 ? 'Off' : `Every ${MINUTES[speed]} min` }))

// ------------------------------------------------------------------ what a new chat opens with
const OPENINGS: Readonly<Record<Opening, string>> = { last: 'My last theme', surprise: 'A surprise' }
export const isOpening = (value: unknown): value is Opening => typeof value === 'string' && Object.hasOwn(OPENINGS, value)
export const OPENING_OPTIONS = (Object.keys(OPENINGS) as Opening[]).map(value => ({ value, label: OPENINGS[value] }))
