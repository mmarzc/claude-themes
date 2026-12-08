/** The rotate switch: 0 holds the theme; 33, 45 or 78 move to the next one every 10, 6 or 2 minutes. */
export type Rpm = 0 | 33 | 45 | 78

/** What kind of work a tool call is: the souvenir's meter counts each kind. */
export type ToolFamily = 'read' | 'shell' | 'edit' | 'web' | 'agent' | 'other'

declare module 'claude-code' {
  interface PluginState {
    'themes-for-claude': {
      /** The theme on screen, by id, such as 'e1970' or 'tokyo'. */
      theme: string
      /** How often the theme changes on its own; 0 holds it. */
      drift: Rpm
      /** Whether the mod plays its sounds (picking a theme, controls, sending). */
      clips: boolean
      /** The gain on every sound, from the row's volume steps: 0.35, 0.6, 0.85 or 1. */
      volume: number
      /** Prompts sent this session: for the souvenir. */
      turns: number
      /** Tool calls this session: for the souvenir. */
      tools: number
      /** Tool calls that failed this session: for the souvenir. */
      errors: number
      /** The minute, bumped once a minute so scene clocks move. */
      tick: number
      /** Tool calls this session by family: the souvenir's meter. */
      tally: Record<ToolFamily, number>
      /** The themes shown this session, by id, each once. */
      visited: string[]
    }
  }
}
