import { expect, test } from 'claude-code/testing'

import { guideOf } from './guide.js'
import { souvenirOf } from './souvenir.js'
import { ERAS } from './eras/index.js'
import { mergeLayer, SKY_MARK } from './fit.js'
import { DAY, IDLE, SAMPLE, daylight, mix } from './live.js'
import { safeStyle } from './limits.js'
import { ADDRESS, BAD_COMMENT, BARE_AMPERSAND, FORBIDDEN, miniature, refusal, structure } from './drawable.js'

// Pictographs and dingbats: the receiver shows none. (The music note ♪ is a text glyph.)
const EMOJI = /[\u{1F000}-\u{1FAFF}\u{2700}-\u{27BF}\u{2600}-\u{2669}\u{266B}-\u{26FF}\u{2B50}\u{2B55}]/u
// A transform attribute on a fitting group would be overridden by the window-fitting rules.
const PINNED = /<g class="(?:L|R|T|B|LT|LB|RT|RB)"[^>]*\stransform=/

const drawable = (svg: string, limit: number) => {
  expect(svg.startsWith('<svg')).toBe(true)
  expect(svg.length).toBeLessThan(limit)
  expect(FORBIDDEN.filter(token => svg.includes(token))).toEqual([])
  expect(svg.match(ADDRESS)?.[0]).toBeUndefined()
  expect(svg.match(BAD_COMMENT)?.[0]).toBeUndefined()
  const { deepest, filters, links } = structure(svg)
  expect(deepest).toBeLessThan(128)
  expect(filters).toBeLessThan(512)
  expect(links).toBeLessThan(256)
  expect(BARE_AMPERSAND.test(svg)).toBe(false)
  expect(refusal(svg, limit)).toBeUndefined()
  expect(PINNED.test(svg)).toBe(false)
  expect(EMOJI.test(svg)).toBe(false)
}

// Words from the chat: the scenes are backgrounds and show none of it.
const CHAT = ['READING', 'WRITING', 'THINKING', 'DELEGATING', 'BROWSING', 'TOOL CALL', 'PROMPTS', 'Claude', '/private/', '/Users/']

test('a scene the app would leave blank is caught before it is drawn', async () => {
  const scene = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000"><rect width="1600" height="1000"/></svg>'
  expect(refusal(scene)).toBeUndefined()
  expect(refusal(scene.replace('<rect', '<use href="#a"/><rect'))).toContain('href')
  expect(refusal(scene.replace('<rect', '<!-- a -- b --><rect'))).toContain('comment')
  expect(refusal(scene.replace('<rect', '<text>R&D</text><rect'))).toContain('ampersand')
  expect(refusal(scene.replace('<svg', '<?xml?><svg'))).toBeDefined()
})

test('every theme has a miniature that can stand in for its scene', async () => {
  for (const era of ERAS) {
    const stand = era.thumb === undefined ? undefined : miniature(era.thumb)
    expect(stand).toBeDefined()
    expect(refusal(stand ?? '')).toBeUndefined()
    expect(stand).toContain('viewBox="0 0 1600 1000"')
  }
})

test('every theme on the list has a scene of its own', async () => {
  const scenes = ERAS.map(era => era.scene)
  expect(new Set(scenes).size).toBe(scenes.length)
})

test('a clock layer merged into its scene restyles nothing of the scene', async () => {
  const scene = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000"><style>.h{fill:blue}</style><g class="L"><rect class="h"/></g></svg>'
  const layer =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000"><style>text{fill:red}.h{fill:url(#g)}@keyframes h{to{opacity:0}}.m{animation:h 2s}@media (prefers-color-scheme:dark){.h{fill:white}}</style>' +
    '<defs><linearGradient id="g"/></defs><g class="L"><text class="h m">09:00</text></g></svg>'
  const merged = mergeLayer(scene, layer)
  // The scene's own rule and element are untouched.
  expect(merged).toContain('<style>.h{fill:blue}</style><g class="L"><rect class="h"/>')
  // The layer's rules reach only its own elements, its names carry the prefix, and the
  // fitting group keeps its name so the scene's window rules place it.
  expect(merged).toContain('.wlv text{fill:red}')
  expect(merged).toContain('.wlv .wlv-h{fill:url(#wlv-g)}')
  expect(merged).toContain('@keyframes wlv-h{')
  expect(merged).toContain('.wlv .wlv-m{animation:wlv-h 2s}')
  expect(merged).toContain('@media (prefers-color-scheme:dark){.wlv .wlv-h{fill:white}}')
  expect(merged).toContain('<g class="wlv">')
  expect(merged).toContain('<g class="L"><text class="wlv-h wlv-m">09:00</text>')
  expect(merged).toContain('id="wlv-g"')
  expect(merged.endsWith('</svg>')).toBe(true)
})

test('a sky layer takes the place of its mark, behind the art after it', async () => {
  const scene = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000"><style>.h{fill:blue}</style><rect class="sky"/>${SKY_MARK}<g class="L"><rect class="h"/></g></svg>`
  const sky = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000"><style>.s{fill:orange}</style><rect class="s"/></svg>'
  const merged = mergeLayer(scene, sky, 'wsk', SKY_MARK)
  expect(merged).toContain('<rect class="sky"/><g class="wsk"><style>.wsk .wsk-s{fill:orange}</style><rect class="wsk-s"/></g><g class="L">')
  expect(merged).not.toContain(SKY_MARK)
  // A scene without the mark keeps its own sky.
  expect(mergeLayer(scene.replace(SKY_MARK, ''), sky, 'wsk', SKY_MARK)).toBe(scene.replace(SKY_MARK, ''))
})

test("a layer's own custom properties reach its elements once merged", async () => {
  const scene = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000"><style>.h{fill:blue}</style></svg>'
  const layer =
    '<svg xmlns="http://www.w3.org/2000/svg"><style>svg{--ink:#fff}@media (prefers-color-scheme:dark){svg .d{--ink:#000}}.d{fill:var(--ink)}</style><text class="d">1</text></svg>'
  const merged = mergeLayer(scene, layer)
  expect(merged).toContain('.wlv{--ink:#fff}')
  expect(merged).toContain('@media (prefers-color-scheme:dark){.wlv .wlv-d{--ink:#000}}')
  expect(merged).toContain('.wlv .wlv-d{fill:var(--ink)}')
})

test('the light follows the day', async () => {
  expect(DAY.map(state => daylight(state.local).phase)).toEqual(['dawn', 'day', 'dusk', 'night'])
  expect(daylight('12:45').sun).toBeGreaterThan(0.99)
  expect(daylight('00:45').sun).toBeLessThan(-0.99)
  expect(mix('#000000', '#ffffff', 0.5)).toBe('#808080')
  expect(mix('#102030', '#102030', 0.3)).toBe('#102030')
})

for (const era of ERAS) {
  test(`${era.label} scene shows nothing from the chat`, async () => {
    expect(CHAT.filter(word => era.scene.includes(word))).toEqual([])
  })

  test(`${era.label} scene leaves the layer names to its layers`, async () => {
    // A merged clock or sky sits in <g class="wlv"> or <g class="wsk">: a scene class of the
    // same name would style or animate the whole layer.
    const classes = [...era.scene.matchAll(/\sclass="([^"]*)"/g)].flatMap(([, list]) => list!.split(/\s+/))
    expect(classes.filter(name => /^w(lv|sk)(-|$)/.test(name))).toEqual([])
  })

  test(`${era.label} paints its palette`, async () => {
    expect(era.problems.filter(line => line.startsWith("Desktop won't paint"))).toEqual([])
  })

  test(`${era.label} scene is drawable`, async () => {
    drawable(era.scene, 60000)
  })

  test(`${era.label} message styles are within the app's limits`, async () => {
    expect(safeStyle(era.style)).toEqual(era.style)
  })

  test(`${era.label} names carry no emoji`, async () => {
    expect(EMOJI.test([era.label, era.short, era.name, era.alt].join(' '))).toBe(false)
  })

  const live = era.live
  if (live !== undefined) {
    test(`${era.label} clock draws into its scene at any time`, async () => {
      for (const state of [IDLE, SAMPLE]) {
        const layer = live(state)
        drawable(layer, 20000)
        expect(CHAT.filter(word => layer.includes(word))).toEqual([])
        const merged = mergeLayer(era.scene, layer)
        drawable(merged, 131072)
        expect(merged).toContain('<g class="wlv">')
      }
    })
  }

  const sky = era.sky
  if (sky !== undefined) {
    test(`${era.label} sky draws behind its scene at every hour`, async () => {
      expect(era.scene).toContain(SKY_MARK)
      for (const state of DAY) {
        const layer = sky(state)
        drawable(layer, 20000)
        const merged = mergeLayer(era.scene, layer, 'wsk', SKY_MARK)
        drawable(era.live === undefined ? merged : mergeLayer(merged, era.live(state)), 131072)
        expect(merged).toContain('<g class="wsk">')
      }
    })
  }

  const thumb = era.thumb
  if (thumb !== undefined) {
    test(`${era.label} guide thumbnail is a small drawable miniature`, async () => {
      drawable(thumb, 4200)
      expect(thumb).toContain('viewBox="0 0 320 200"')
      expect(thumb).not.toContain('@keyframes')
    })
  }
}

test('the program guide and souvenir cards stay small and clean for every station', async () => {
  const session = {
    date: '3 DEC 2026',
    from: '09:00',
    to: '10:30',
    local: '23:30',
    minutes: 90,
    turns: 12,
    tools: 64,
    errors: 2,
    tally: { read: 20, shell: 14, edit: 18, web: 6, agent: 2, other: 4 },
    stations: 5,
  }
  for (const era of ERAS) {
    drawable(guideOf(era, 'Band', true), 9000)
    drawable(souvenirOf(era, 'Band', session), 12000)
  }
})

test('every station has its own id and chip', async () => {
  expect(new Set(ERAS.map(era => era.id)).size).toBe(ERAS.length)
  expect(new Set(ERAS.map(era => era.short)).size).toBe(ERAS.length)
})
