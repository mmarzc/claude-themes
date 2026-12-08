// Every window. Each scene's root slices a 1600x1000 view, and its side art sits in groups
// (.L/.R and their top and bottom kinds) with trim bands (.T/.B) above and below. One shared
// set of rules replaces each scene's own for those groups, so every scene fits alike:
//
// - Wider than 16:10 the slice crops the top and bottom: each side's art shrinks by --w to
//   the visible height, and the trim bands slide in by --sh to the window's top and bottom.
// - Beside the chat column each side's art shrinks by --k to fit its own gutter, standing on
//   the window's bottom edge (top-hung kinds keep to the top), so nothing grounded floats.
// - Narrower than 16:10 the slice crops the sides: each side slides out by --cx to the
//   visible edge, so its art is never cut off and never pushed in toward the column.
//
// Each ladder of @media rules sets only its variable on the root; a handful of group rules
// read them all. That keeps the CSS small enough for every scene.

const VIEW_W = 1600
const VIEW_H = 1000

/** A number as short as CSS allows: 0.25 becomes .25. */
const n = (v: number) => String(Number(v.toFixed(3))).replace(/^(-?)0\./, '$1.')
const ratio = (v: number) => `${Math.round(v * 100)}/100`

const LEFT = '.L,.LT,.LB'
const RIGHT = '.R,.RT,.RB'

// The aspect ratios where the wide rules step; finer where windows commonly are.
const STEPS = [1.6, 1.65, 1.7, 1.75, 1.8, 1.85, 1.9, 1.95, 2, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.8, 3, 3.3, 3.6, 4, 4.5, 5, 6, 8]

const wideRules = (): string => {
  // The art fits the window at each step's widest; the bands sit at its middle.
  let css =
    `@media (min-aspect-ratio:${ratio(STEPS[0]!)}){${LEFT},${RIGHT}{transform:scale(var(--w))}` +
    `.T{transform:translate(0,var(--sh))}.B{transform:translate(0,calc(-1*var(--sh)))}}`
  for (let i = 0; i < STEPS.length - 1; i++) {
    const lo = STEPS[i]!
    const hi = STEPS[i + 1]!
    const scale = VIEW_W / hi / VIEW_H
    const shift = (VIEW_H - (2 * VIEW_W) / (lo + hi)) / 2
    css += `@media (min-aspect-ratio:${ratio(lo)}){svg{--w:${n(scale)};--sh:${n(shift)}px}}`
  }

  return css
}

// Beside the chat column. The column (the prompt box's width, measured in the app at about
// 522-533 points whatever the window) is centred, so each side has (width - COLUMN) / 2
// points of its own. A side's art is about ART x the window's height in points wide at any
// aspect (the slice fits the height either way), and it shrinks only when it has to, to fit
// its gutter plus a little overlap: k = (gutter + OVERLAP) / (ART x height), held to 0.5-1.
// That is a factor of the width times a factor of the height, so a short ladder of width
// rules and one of height rules covers every window, and the two multiply. Each rung errs
// small, so the art never reaches further than meant. With the sidebar open the gutters are
// narrower: the film pass slides the covered side's art out from under it, and what then
// reaches into the column is calmed by the reading lane.
const COLUMN = 530
const ART = 0.36
const OVERLAP = 30

/** About how many points each side of the chat column has, in a window this wide. */
const gutter = (width: number): number => Math.max(0, (width - COLUMN) / 2)

const gutterRules = (): string => {
  let css = ''
  for (let w = 600; w <= 1400; w += 40) {
    css += `@media (min-width:${w}px){svg{--kw:${n((gutter(w) + OVERLAP) / 1000)}}}`
  }
  for (let h = 400; h <= 1600; h += 50) {
    css += `@media (min-height:${h}px){svg{--kh:${n(1000 / (ART * (h + 50)))}}}`
  }

  return css
}

const narrowRules = (): string => {
  let css = ''
  for (let hi = 1.6; hi > 0.5; hi = Number((hi - 0.05).toFixed(2))) {
    const lo = Number((hi - 0.05).toFixed(2))
    css += `@media (max-aspect-ratio:${ratio(hi)}){svg{--cx:${n(Math.max(0, VIEW_W / 2 - (VIEW_H / 2) * lo))}px}}`
  }

  return css
}

// The group rules. A side shrinks by --w then --k about the middle of its own edge; --y
// moves it back down by what that took off below, so its foot stays on the window's bottom
// edge (the visible bottom is 500 x --w below the middle at any aspect). Top-hung kinds move
// up instead.
const groupRules = (): string => {
  const out = 'var(--cx)'
  const back = 'calc(-1*var(--cx))'
  const down = 'var(--y)'
  const up = 'calc(-1*var(--y))'

  return (
    `svg{--w:1;--sh:0px;--kw:${n((gutter(560) + OVERLAP) / 1000)};--kh:${n(1000 / (ART * 400))};--cx:0px}` +
    `${LEFT}{transform-origin:0 ${VIEW_H / 2}px}${RIGHT}{transform-origin:${VIEW_W}px ${VIEW_H / 2}px}` +
    `${LEFT},${RIGHT}{--k:clamp(.5,calc(var(--kw)*var(--kh)),1);--y:calc(${VIEW_H / 2}px*var(--w)*(1 - var(--k)));scale:var(--k)}` +
    `.L,.LB{translate:${out} ${down}}.LT{translate:${out} ${up}}` +
    `.R,.RB{translate:${back} ${down}}.RT{translate:${back} ${up}}`
  )
}

const WIDE = groupRules() + wideRules() + gutterRules() + narrowRules()

// One `@media (max-aspect-ratio:…){…}` block: the scene's own narrow-window rules.
const OWN_NARROW = /@media\s*\(max-aspect-ratio:[^)]*\)\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g
// A rule that moves only the fitting groups: the shared rules above do that now.
const MOVES_SIDES = /^\s*\.(?:L|R|LT|LB|RT|RB)(?:\s*,\s*\.(?:L|R|LT|LB|RT|RB))*\s*$/

// A scene's narrow-window block without its rules for the fitting groups.
const keepOwn = (block: string): string => {
  const open = block.indexOf('{')
  const inner = block.slice(open + 1, -1)
  const kept = [...inner.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .filter(([, selector, body]) => !(MOVES_SIDES.test(selector!) && /^\s*transform\s*:[^;]*;?\s*$/.test(body!)))
    .map(([rule]) => rule)
    .join('')

  return kept === '' ? '' : `${block.slice(0, open)}{${kept}}`
}

// One `@media (min-aspect-ratio:…){…}` block, with its rules one level deep.
const OWN_WIDE = /@media\s*\(min-aspect-ratio:[^)]*\)\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g

/** The scene with the shared window rules in place of its own for the side art. */
export const fitWide = (scene: string): string => {
  const end = scene.indexOf('</style>')
  if (end < 0) {
    return scene
  }

  const head = scene.slice(0, end).replace(OWN_WIDE, '').replace(OWN_NARROW, keepOwn)

  return head + WIDE + scene.slice(end)
}

// The window-fitting groups a layer shares with its scene: their names stay as they are.
const FITTING = new Set(['L', 'R', 'T', 'B', 'LT', 'LB', 'RT', 'RB'])

// Every rule in `css` limited to elements under `scope`, @media blocks included;
// @keyframes and other @-blocks are kept whole.
const scopeCss = (css: string, scope: string): string => {
  let out = ''
  let i = 0
  while (i < css.length) {
    const open = css.indexOf('{', i)
    if (open < 0) {
      break
    }

    let depth = 1
    let j = open + 1
    while (j < css.length && depth > 0) {
      depth += css[j] === '{' ? 1 : css[j] === '}' ? -1 : 0
      j++
    }

    const head = css.slice(i, open).trim()
    const body = css.slice(open + 1, j - 1)
    if (head.startsWith('@media') || head.startsWith('@supports')) {
      out += `${head}{${scopeCss(body, scope)}}`
    } else if (head.startsWith('@')) {
      out += `${head}{${body}}`
    } else if (head !== '') {
      // The layer's own root is gone once merged: a rule on `svg` (the usual home of its
      // custom properties) lands on the group that takes its place.
      out += `${head
        .split(',')
        .map(selector => selector.trim())
        .map(selector => (/^svg(?![\w-])/.test(selector) ? scope + selector.slice(3) : `${scope} ${selector}`))
        .join(',')}{${body}}`
    }
    i = j
  }

  return out
}

/**
 * A clock layer drawn into its scene, so the two are one picture: the film pass and the
 * reading lane treat both alike, and the scene's own fitting rules place the layer's
 * .L/.R/.T/.B groups exactly on the scene's. The layer's classes, ids and keyframes get
 * `ns` in front and its CSS reaches only its own elements, so nothing in it can restyle
 * the scene. With `at`, the layer takes the place of that mark in the scene (a sky, behind
 * the art after it) instead of going on top; a scene without the mark is left as it is.
 */
export const mergeLayer = (scene: string, layer: string, ns = 'wlv', at?: string): string => {
  const start = layer.indexOf('>')
  const close = layer.lastIndexOf('</svg>')
  const end = at === undefined ? scene.lastIndexOf('</svg>') : scene.indexOf(at)
  if (!layer.startsWith('<svg') || start < 0 || close < start || end < 0) {
    return scene
  }

  let inner = layer.slice(start + 1, close)
  const frames = [...inner.matchAll(/@keyframes\s+([\w-]+)/g)].map(match => match[1]!)
  const renamed = (name: string) => (FITTING.has(name) ? name : `${ns}-${name}`)

  const style = (css: string) => {
    let rules = css.replace(/\/\*[\s\S]*?\*\//g, '')
    for (const name of frames) {
      rules = rules.replace(new RegExp(`(?<![.#\\w-])${name}(?![\\w-])`, 'g'), `${ns}-${name}`)
    }
    rules = rules.replace(/\.(-?[A-Za-z_][\w-]*)/g, (_, name: string) => `.${renamed(name)}`)
    rules = rules.replace(/url\(#([\w-]+)\)/g, `url(#${ns}-$1)`)

    return `<style>${scopeCss(rules, `.${ns}`)}</style>`
  }
  const marks = (markup: string) =>
    markup
      .replace(/\sclass="([^"]*)"/g, (_, list: string) => ` class="${list.split(/\s+/).filter(Boolean).map(renamed).join(' ')}"`)
      .replace(/\sid="([^"]+)"/g, ` id="${ns}-$1"`)
      .replace(/url\(#([\w-]+)\)/g, `url(#${ns}-$1)`)
  // The style blocks and the markup between them, each renamed once.
  inner = inner
    .split(/(<style>[\s\S]*?<\/style>)/)
    .map(part => (part.startsWith('<style>') ? style(part.slice(7, -8)) : marks(part)))
    .join('')

  return `${scene.slice(0, end)}<g class="${ns}">${inner}</g>${scene.slice(end + (at?.length ?? 0))}`
}

/** Where a scene takes its sky layer: drawn there, behind everything after it. */
export const SKY_MARK = '<g id="sky"/>'
