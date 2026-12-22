# Claude Themes — a theme radio for Claude

A theme mod for the Claude desktop app. Tune through 29 themes in five categories. Each one
re-themes the whole window with its own illustrated scene, palette, message styles and
sounds, and the scene keeps the real time on a clock of its own.

An unofficial fan project. It is not made, endorsed or supported by Anthropic; Claude is a
trademark of Anthropic.

<table>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/tokyo-dark.jpg"><img src="docs/themes/tokyo-light.jpg" alt="Tokyo theme scene"></picture><br>Tokyo</td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/kyoto-dark.jpg"><img src="docs/themes/kyoto-light.jpg" alt="Rural Japan theme scene"></picture><br>Rural Japan</td>
</tr>
<tr>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/e1950-dark.jpg"><img src="docs/themes/e1950-light.jpg" alt="1950s theme scene"></picture><br>1950s</td>
<td width="50%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/paris-dark.jpg"><img src="docs/themes/paris-light.jpg" alt="Paris theme scene"></picture><br>Paris</td>
</tr>
</table>

[See all 29 themes](#all-the-themes)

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
- **Light and dark.** Every theme follows the system setting, except Cyberpunk and Market
  Terminal, which are always dark.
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

## All the themes

These are the scenes on their own, without the chat that sits in the middle. They show the
light or dark version to match your GitHub setting.

### Decades

<table>
<tr>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/e1920-dark.jpg"><img src="docs/themes/e1920-light.jpg" alt="1920s theme scene"></picture><br>1920s</td>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/e1930-dark.jpg"><img src="docs/themes/e1930-light.jpg" alt="1930s theme scene"></picture><br>1930s</td>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/e1940-dark.jpg"><img src="docs/themes/e1940-light.jpg" alt="1940s theme scene"></picture><br>1940s</td>
</tr>
<tr>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/e1950-dark.jpg"><img src="docs/themes/e1950-light.jpg" alt="1950s theme scene"></picture><br>1950s</td>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/e1960-dark.jpg"><img src="docs/themes/e1960-light.jpg" alt="1960s theme scene"></picture><br>1960s</td>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/e1970-dark.jpg"><img src="docs/themes/e1970-light.jpg" alt="1970s theme scene"></picture><br>1970s</td>
</tr>
<tr>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/e1980-dark.jpg"><img src="docs/themes/e1980-light.jpg" alt="1980s theme scene"></picture><br>1980s</td>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/e1990-dark.jpg"><img src="docs/themes/e1990-light.jpg" alt="1990s theme scene"></picture><br>1990s</td>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/e2000-dark.jpg"><img src="docs/themes/e2000-light.jpg" alt="2000s theme scene"></picture><br>2000s</td>
</tr>
</table>

### Cinema

<table>
<tr>
<td width="33%"><img src="docs/themes/neon-dark.jpg" alt="Cyberpunk theme scene"><br>Cyberpunk</td>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/wilds-dark.jpg"><img src="docs/themes/wilds-light.jpg" alt="Alien Jungle theme scene"></picture><br>Alien Jungle</td>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/orbit-dark.jpg"><img src="docs/themes/orbit-light.jpg" alt="Deep Space theme scene"></picture><br>Deep Space</td>
</tr>
<tr>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/hotel-dark.jpg"><img src="docs/themes/hotel-light.jpg" alt="Grand Hotel theme scene"></picture><br>Grand Hotel</td>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/dunes-dark.jpg"><img src="docs/themes/dunes-light.jpg" alt="Desert Planet theme scene"></picture><br>Desert Planet</td>
</tr>
</table>

### Cities

<table>
<tr>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/tokyo-dark.jpg"><img src="docs/themes/tokyo-light.jpg" alt="Tokyo theme scene"></picture><br>Tokyo</td>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/nyc-dark.jpg"><img src="docs/themes/nyc-light.jpg" alt="New York theme scene"></picture><br>New York</td>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/miami-dark.jpg"><img src="docs/themes/miami-light.jpg" alt="Miami theme scene"></picture><br>Miami</td>
</tr>
<tr>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/sf-dark.jpg"><img src="docs/themes/sf-light.jpg" alt="San Francisco theme scene"></picture><br>San Francisco</td>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/london-dark.jpg"><img src="docs/themes/london-light.jpg" alt="London theme scene"></picture><br>London</td>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/singapore-dark.jpg"><img src="docs/themes/singapore-light.jpg" alt="Singapore theme scene"></picture><br>Singapore</td>
</tr>
<tr>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/paris-dark.jpg"><img src="docs/themes/paris-light.jpg" alt="Paris theme scene"></picture><br>Paris</td>
</tr>
</table>

### World

<table>
<tr>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/kyoto-dark.jpg"><img src="docs/themes/kyoto-light.jpg" alt="Rural Japan theme scene"></picture><br>Rural Japan</td>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/ancientrome-dark.jpg"><img src="docs/themes/ancientrome-light.jpg" alt="Ancient Rome theme scene"></picture><br>Ancient Rome</td>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/rome-dark.jpg"><img src="docs/themes/rome-light.jpg" alt="Modern Rome theme scene"></picture><br>Modern Rome</td>
</tr>
<tr>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/riviera-dark.jpg"><img src="docs/themes/riviera-light.jpg" alt="Coastal Italy theme scene"></picture><br>Coastal Italy</td>
</tr>
</table>

### Other

<table>
<tr>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/lab-dark.jpg"><img src="docs/themes/lab-light.jpg" alt="Laboratory theme scene"></picture><br>Laboratory</td>
<td width="33%"><img src="docs/themes/market-dark.jpg" alt="Market Terminal theme scene"><br>Market Terminal</td>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/departures-dark.jpg"><img src="docs/themes/departures-light.jpg" alt="Airport theme scene"></picture><br>Airport</td>
</tr>
<tr>
<td width="33%"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/themes/observatory-dark.jpg"><img src="docs/themes/observatory-light.jpg" alt="Observatory theme scene"></picture><br>Observatory</td>
</tr>
</table>

## License

[MIT](LICENSE)
