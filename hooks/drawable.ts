// What the desktop app or the engine would refuse or leave blank in a scene. The tests hold
// every scene to these rules, and the backdrop checks each scene against them again before
// drawing it, so a scene that slips through (one half-written, say) never leaves the window bare.

// The desktop app's check for moving scenes refuses lighting filters, tiles and pictures too:
// a scene with one is held still, its shader never plays and the reading lane is lost.
export const FORBIDDEN = [
  '<image',
  'foreignObject',
  'href',
  '\\',
  '@import',
  '@font-face',
  'data:',
  'CDATA',
  '<!DOCTYPE',
  '<?',
  'feDiffuseLighting',
  'feSpecularLighting',
  'feDistantLight',
  'fePointLight',
  'feSpotLight',
  'feTile',
  'feImage',
]
// Any address but the SVG namespace's own.
export const ADDRESS = /(?:https?:)?\/\/(?!www\.w3\.org\/)[\w.-]+\.[a-z]{2,}/i
// A comment the app can misread: one holding a tag's bracket or a double dash.
export const BAD_COMMENT = /<!--(?:(?!-->)[\s\S])*?(?:<|--(?!>))/
// An ampersand that starts no entity the app knows.
export const BARE_AMPERSAND = /&(?!amp;|lt;|gt;|quot;|apos;)/
// The engine's own limit is 131,072; the app writes a still scene out longer than it reads in.
export const SCENE_LIMIT = 120_000

/** The app's structure limits: tag depth, filter tags, and patterns, masks, clips and markers. */
export const structure = (svg: string) => {
  let depth = 0
  let deepest = 0
  for (const [, close, , selfClose] of svg.matchAll(/<(\/?)([a-zA-Z][\w:-]*)[^>]*?(\/?)>/g)) {
    if (close === '/') {
      depth--
    } else if (selfClose !== '/') {
      deepest = Math.max(deepest, ++depth)
    }
  }
  const filters = (svg.match(/<fe[A-Z]/g) ?? []).length
  const links = (svg.match(/<(?:pattern|mask|clipPath|marker)\b/g) ?? []).length

  return { deepest, filters, links }
}

/** Why the app would refuse this scene, or undefined when it would draw it. */
export const refusal = (svg: string, limit: number = SCENE_LIMIT): string | undefined => {
  if (!svg.startsWith('<svg')) {
    return 'it does not start with <svg'
  }
  if (svg.length >= limit) {
    return `it is ${svg.length} characters long`
  }
  const token = FORBIDDEN.find(each => svg.includes(each))
  if (token !== undefined) {
    return `it holds ${token}`
  }
  if (ADDRESS.test(svg)) {
    return 'it names an outside address'
  }
  if (BAD_COMMENT.test(svg)) {
    return 'a comment holds a bracket or a double dash'
  }
  if (BARE_AMPERSAND.test(svg)) {
    return 'it holds a bare ampersand'
  }
  const { deepest, filters, links } = structure(svg)
  if (deepest >= 128 || filters >= 512 || links >= 256 || deepest * links > 4096) {
    return 'its structure passes the app limits'
  }

  return undefined
}

/** The guide's miniature (viewBox 0 0 320 200) as a full scene, filled edge to edge. */
export const miniature = (thumb: string): string | undefined => {
  const open = thumb.indexOf('>')
  const close = thumb.lastIndexOf('</svg>')
  if (!thumb.startsWith('<svg') || open < 0 || close < open) {
    return undefined
  }

  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">' +
    `<svg width="1600" height="1000" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice">${thumb.slice(open + 1, close)}</svg></svg>`
  )
}
