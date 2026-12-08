// The desktop app's limits on a look's message styles. A look with one number out of range
// is refused whole, so every station's styles pass through here on the way to the app:
// each number is held to its range, the same way the app would want it written.

import type { ThemeStyle } from 'claude-code'

// The range of each numeric style field, by name, wherever it appears in a rule.
const RANGES: Readonly<Record<string, readonly [number, number]>> = {
  padding: [0, 48],
  paddingX: [0, 48],
  paddingY: [0, 48],
  paddingTop: [0, 48],
  paddingRight: [0, 48],
  paddingBottom: [0, 48],
  paddingLeft: [0, 48],
  borderWidth: [0, 8],
  fontSize: [11, 28],
  letterSpacing: [-1, 4],
  lineHeight: [12, 48],
}

const RADIUS = [0, 64] as const
const SHADOW = { x: [-16, 16], y: [-16, 16], blur: [0, 32] } as const
// A message kind takes up to this many rules, one per message.
const MAX_RULES = 4

const within = (value: unknown, [low, high]: readonly [number, number]): unknown =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(high, Math.max(low, value)) : value

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const fix = (value: unknown, key?: string): unknown => {
  if (Array.isArray(value)) {
    return key === 'radius' ? value.map(each => within(each, RADIUS)) : value.map(each => fix(each))
  }

  if (!isRecord(value)) {
    return key === 'radius' ? within(value, RADIUS) : value
  }

  const out: Record<string, unknown> = {}
  for (const [name, each] of Object.entries(value)) {
    const range = RANGES[name]
    if (range !== undefined) {
      out[name] = within(each, range)
    } else if (name === 'shadow' && isRecord(each)) {
      const shadow: Record<string, unknown> = { ...each }
      for (const axis of ['x', 'y', 'blur'] as const) {
        if (axis in shadow) {
          shadow[axis] = within(shadow[axis], SHADOW[axis])
        }
      }
      out[name] = shadow
    } else {
      out[name] = fix(each, name)
    }
  }

  // A line is never shorter than its letters.
  if (typeof out.lineHeight === 'number' && typeof out.fontSize === 'number' && out.lineHeight < out.fontSize) {
    out.lineHeight = out.fontSize
  }

  return out
}

/** The style with every number held to the app's range, so the look is never refused. */
export const safeStyle = (style: ThemeStyle): ThemeStyle => {
  const out = fix(style) as Record<string, unknown>
  for (const kind of ['UserMessage', 'AssistantMessage']) {
    const rules = out[kind]
    if (Array.isArray(rules) && rules.length > MAX_RULES) {
      out[kind] = rules.slice(0, MAX_RULES)
    }
  }

  return out as ThemeStyle
}

/** A glass opacity the app takes: 0 to 1. */
export const safeOpacity = (opacity: number | undefined): number | undefined =>
  opacity === undefined ? undefined : Math.min(1, Math.max(0, opacity))
