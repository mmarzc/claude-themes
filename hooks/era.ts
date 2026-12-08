import type { ThemeBackdropGlass, ThemeColors, ThemeSound, ThemeStyle } from 'claude-code'

import type { Live } from './live.js'

/** The receiver's bands: each groups stations of one kind. */
export type Band = 'decades' | 'cinema' | 'cities' | 'world' | 'studio'

// One station on the receiver: everything a theme changes about the session.
export type Era = {
  /** File, scene and sound id, such as 'e1920' or 'tokyo'. */
  id: string
  /** Which band the station is on; decades when absent. */
  band?: Band
  /** The decade, such as '1920s'. */
  label: string
  /** The tuner chip, such as '20s' or 'Y2K'. */
  short: string
  /** The station's name, such as 'Gramophone Deco'. */
  name: string
  /** The backdrop scene: one SVG string. */
  scene: string
  /** One sentence describing the scene, for screen readers. */
  alt: string
  /** The palette: `makeColors(...).theme` with the four message colors merged into `inputs`. */
  colors: ThemeColors
  /** `makeColors(...).problems`: no line may start with "Desktop won't paint". */
  problems: string[]
  /**
   * A station made for one mode only, such as an always-night city: the app shows that mode
   * while the station is on, whatever the person's own setting (`overrideColorScheme`), so the
   * scene and the words stay matched. Absent, the station follows the person's light or dark mode.
   */
  scheme?: 'light' | 'dark'
  /** How the conversation's rows look in this decade. */
  style: ThemeStyle
  /** The app's own cues for this theme (no ambience). */
  sound?: ThemeSound
  /** How much the desktop frosts its panels over the scene. */
  glass: ThemeBackdropGlass
  /** Retired: ignored, and removed once no station sets it. */
  water?: unknown
  /** Retired: ignored, and removed once no station sets it. */
  trace?: unknown
  /**
   * A clock layer: a transparent SVG over the scene showing the real time on the scene's own
   * clock, redrawn once a minute (live.ts). Absent where the scene has no clock.
   */
  live?: (state: Live) => string
  /**
   * A sky layer: an SVG of the scene's own 1600x1000 view, drawn behind the scene's art in
   * place of the scene's `<g id="sky"/>` mark and redrawn once a minute from the time where
   * the station is (`state.local`), so the light follows the day: dawn, day, dusk, night
   * (live.ts `daylight`). The hour sets the colour of the light; the light or dark mode still
   * sets how bright it is, so the words stay readable either way. Whatever the scene draws
   * under the mark is its sky for the program guide, and if the layer fails.
   */
  sky?: (state: Live) => string
  /**
   * The program guide's thumbnail: a small SVG miniature of the scene (viewBox 0 0 320 200,
   * at most 4,000 characters, light and dark, no motion). Absent, the guide draws a card in
   * the station's colors.
   */
  thumb?: string
  /**
   * The shader's still film pass over the scene: grain 0 to 0.08 (default 0.022), vignette
   * 0 to 0.5 (default 0.16, how much the corners darken), lane 0 to 1 (default 0.8, how far
   * the scene behind the chat column fades to its wall tone so the words over it stay clear).
   */
  film?: { grain?: number; vignette?: number; lane?: number }
}
