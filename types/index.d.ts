/** How often the theme changes on its own: 0 never; 33, 45 or 78 every 10, 6 or 2 minutes. */
export type Rpm = 0 | 33 | 45 | 78

/** How strongly the scene shows behind the chat. */
export type Clarity = 'vivid' | 'balanced' | 'calm'

/** What a new chat opens with: the theme used last, or a different one each time. */
export type Opening = 'last' | 'surprise'

/** What kind of work a tool call is: the souvenir's meter counts each kind. */
export type ToolFamily = 'read' | 'shell' | 'edit' | 'web' | 'agent' | 'other'

declare module 'claude-code' {
  interface PluginState {
    'themes-for-claude': {
      /** The theme on screen, by id, such as 'e1970' or 'tokyo'; '' until one is picked. */
      theme: string
      /** Whether the person has switched the themes off, back to Claude's own look. */
      isOff: boolean
      /** The themes marked as favorites, by id. */
      favorites: string[]
      /** Whether the pickers are browsing the favorites instead of a category. */
      wantsFavorites: boolean
      /** The theme last used in each category, by category id. */
      places: Record<string, string>
      /** How strongly the scene shows behind the chat. */
      clarity: Clarity
      /** What a new chat opens with. */
      opening: Opening
      /** How often the theme changes on its own; 0 holds it. */
      drift: Rpm
      /** Whether the mod plays its sounds (picking a theme, controls, sending). */
      clips: boolean
      /** The gain on every sound, from the volume steps: 0.35, 0.6, 0.85 or 1. */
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
