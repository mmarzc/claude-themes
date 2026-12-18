# Claude Themes — a theme radio for Claude

A theme mod for the Claude desktop app. Tune through 29 themes in five categories. Each one
re-themes the whole window with its own illustrated scene, palette, message styles and
sounds, and the scene keeps the real time on a clock of its own.

| Category | Themes |
| --- | --- |
| Decades | 1920s Gramophone Deco · 1930s Streamline Bakelite · 1940s Valve Wireless · 1950s Atomic Jukebox · 1960s Light Show Lounge · 1970s Walnut Synth · 1980s Neon Boombox · 1990s Disc Player · 2000s Liquid Chrome |
| Cinema | Cyberpunk · Alien Jungle · Deep Space · Grand Hotel · Desert Planet |
| Cities | Tokyo · New York · Miami · San Francisco · London · Singapore · Paris |
| World | Rural Japan · Ancient Rome · Modern Rome · Coastal Italy |
| Other | Laboratory · Market Terminal · Airport · Observatory |

## What it does

- **Backdrop.** A full-window scene for each theme. Its landmarks and furniture stand in the
  margins either side of the chat, and a soft veil behind the chat and prompt keeps the text
  easy to read. Scenes crop to fill the window and never stretch; the side art fits any
  window, from tall to ultra-wide. Motion is kept to what would really move there, like a record turning or a
  flag in the wind. City and landscape skies follow the time of day, and every scene shows
  the real time somewhere: a station clock, a tower dial, a departures board.
- **Light and dark.** Every theme has both, and follows the system setting.
- **Message styles.** Your messages, Claude's replies and tool calls become objects of the
  theme: ivory tickets, telegrams, cassette labels, wax tablets, departure slips.
- **Each theme sounds like itself.** Changing theme plays its jingle and controls click.
  Sending plays the theme's send sound, and when an answer arrives a short phrase in its
  voice follows. When Claude asks you something (a question, a plan to approve) the phrase
  lilts upward; stopping a reply winds it down like a tape; a failed reply plays it low and
  muffled. Typing is silent. No voices, no ambience, no tool noises. **Sound on** in
  the row above the prompt box turns all of it off and back on, and **Volume** sets it to
  Quiet, Medium, Loud or Full; both are kept for your next session.
- **Rotate.** Optional: the theme moves to the next one in its category on its own, every 10, 6
  or 2 minutes, silently. Off by default.
- **Program guide.** A pane with every category and a picture of each theme in it, plus Surprise
  me, Rotate, Sounds and Souvenir.
- **Souvenir.** A card from the theme you're on with this session's prompts, tool calls,
  failures and minutes. Save it as an SVG into `walnut-souvenirs/` in the project.

## Where it shows

The full look (scene, veil, picker row) draws in local chats in the desktop app's Code tab.
A terminal, a Remote Control view and cloud chats don't draw backdrops. A new chat's session
starts with its first message, so a theme picked before then is kept and appears as you send.

## Controls

- The row above the prompt box: pick a category, then a theme; ‹ and › step through the category;
  **All themes** opens the program guide; **Sound** and **Volume** set the sounds.
- Right-click anywhere: next or previous theme, the program guide, the souvenir.
- `/tune` with `next`, `prev`, `category`, `surprise`, a theme (`tokyo`, `paris`), a year
  (`1984`), `rotate 10` (or 6, 2, `off`), `guide`, `souvenir` or `mute`. `/guide` opens the
  program guide.

macOS **Increase Contrast** and **Reduce Transparency** make the app draw plain rows and no
backdrop; **Reduce Motion** holds every scene still.

## Install

At the prompt of a terminal session:

```
/plugin install themes-for-claude --marketplace mmarzc/claude-themes
```

From a shell:

```bash
claude plugin install themes-for-claude --marketplace mmarzc/claude-themes
```

Answer `y` to add the marketplace, then choose the user scope so every new session has it.
In the desktop app, where `/plugin` does not run: click + next to the prompt box, then
Plugins, Add marketplace with `mmarzc/claude-themes`, then Add plugin.

If you were invited to a private copy of this repository, installing also needs a git
credential for github.com on your machine (an SSH key, or `gh auth login` then
`gh auth setup-git`).

`claude plugin uninstall themes-for-claude` removes it.

## What it touches

- **No network, no programs.** The mod makes no web requests and starts no processes.
- **Your chat stays yours.** It counts prompts and tool calls for the souvenir (how many, and
  of which kind) and plays a sound when they happen. It never reads or keeps what you type,
  what Claude replies or what any file holds, and it passes every prompt and tool call on
  unchanged.
- **What it remembers between sessions:** the theme you picked last, and the sound and volume
  settings.
- **The one file it writes:** pressing Save on the souvenir writes
  `walnut-souvenirs/<theme>-<date>-<time>.svg` into the current project. Nothing is written
  otherwise. Add `walnut-souvenirs/` to the project's `.gitignore` if you don't want the cards
  committed.
