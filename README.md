# Claude Themes

29 illustrated themes for the Claude desktop app, in five categories. Each one
re-themes the whole window with its own illustrated scene, palette, message styles and
sounds, and the scene keeps the real time on a clock of its own.

An unofficial fan project. It is not made, endorsed or supported by Anthropic; Claude is a
trademark of Anthropic.

<table>
<tr>
<td width="50%"><img src="docs/themes/nyc-light.jpg" alt="New York theme scene"><br>New York</td>
<td width="50%"><img src="docs/themes/sf-light.jpg" alt="San Francisco theme scene"><br>San Francisco</td>
</tr>
<tr>
<td width="50%"><img src="docs/themes/paris-light.jpg" alt="Paris theme scene"><br>Paris</td>
<td width="50%"><img src="docs/themes/e1980-light.jpg" alt="1980s theme scene"><br>1980s</td>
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
  margins either side of the chat, and a calm area behind the chat keeps the text easy to
  read. The scene fits any window, from tall to 32:9, and moves aside for the sidebar and
  side panes without stretching. Motion is kept to what would really move there, like a
  record turning or a flag in the wind. City and landscape skies follow the time of day, and
  every scene shows the real time somewhere: a station clock, a tower dial, a departures board.
- **Light and dark.** Every theme follows the system setting, except Cyberpunk and Market
  Terminal, which are always dark.
- **Message styles.** Your messages, Claude's replies and tool calls become objects of the
  theme: ivory tickets, telegrams, cassette labels, wax tablets, departure slips.
- **Each theme sounds like itself.** Changing theme plays its jingle and controls click.
  Sending plays the theme's send sound, and when an answer arrives a short phrase in its
  voice follows. When Claude asks you something (a question, a plan to approve) the phrase
  lilts upward; stopping a reply winds it down like a tape; a failed reply plays it low and
  muffled. Typing is silent. No voices, no ambience, no tool noises.
- **Gallery.** Every theme as a picture; click one to use it. Your settings are below them.
- **Favorites.** Star the themes you like and they become a list of their own, next to the
  categories.
- **Souvenir.** A card from the theme you're on with this session's prompts, tool calls,
  failures and minutes. Save it as an SVG into `theme-souvenirs/` in the project.

## Where it shows

The full look (scene, veil, picker row) draws in local chats in the desktop app's Code tab.
A terminal, a Remote Control view and cloud chats don't draw backdrops. A new chat's session
starts with its first message, so a theme picked before then is kept and appears as you send.

## Controls

**The row above the prompt box.** ‹ and › step through the list, then a category and a theme
to pick, then **Gallery** and the sound switch. In a narrow window the sound switch, the
arrows and the category leave the row in that order; the gallery has all of them.

**The gallery** (`/themes`) also holds the settings:

| Setting | Choices |
| --- | --- |
| Scene | Vivid, Balanced, or Calm, which hides more of the scene behind the words |
| Sound | Off, Quiet, Medium, Loud or Full |
| Rotate | Off, or a new theme from the current list every 10, 6 or 2 minutes, silently |
| New chats open with | The last theme, or a surprise |

It also has **Turn themes off**, which goes back to Claude's own look until you turn them on.

**Right-click** anywhere for the next or previous theme, favorites and the gallery.

**`/tune`** does the same by typing:

| Type | To |
| --- | --- |
| `/tune tokyo`, `/tune 1984` | Use a theme, by name or year |
| `/tune next`, `prev`, `surprise`, `category` | Move around |
| `/tune favorite`, `/tune favorites` | Star the current theme, or browse your favorites |
| `/tune vivid`, `balanced`, `calm` | Set the scene strength |
| `/tune rotate 10`, `/tune rotate off` | Change themes on a timer |
| `/tune mute` | Turn sounds off or on |
| `/tune souvenir` | Open the session souvenir |
| `/tune off`, `/tune on` | Turn themes off or on |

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

`claude plugin update themes-for-claude` gets the newest version, and
`claude plugin uninstall themes-for-claude` removes it. Either takes effect in new sessions.

## What it touches

- **No network, no programs.** The mod makes no web requests and starts no processes.
- **Your chat stays yours.** It counts prompts and tool calls for the souvenir (how many, and
  of which kind) and plays a sound when they happen. It never reads or keeps what you type,
  what Claude replies or what any file holds, and it passes every prompt and tool call on
  unchanged.
- **What it remembers between sessions:** your last theme, your favorites and your settings.
- **The one file it writes:** pressing Save on the souvenir writes
  `theme-souvenirs/<theme>-<date>-<time>.svg` into the current project. Nothing is written
  otherwise. Add `theme-souvenirs/` to the project's `.gitignore` if you don't want the cards
  committed.

## All the themes

These are the scenes on their own, without the chat that sits in the middle. They are
shown in light mode, apart from Cyberpunk and Market Terminal, which are always dark.

### Decades

<table>
<tr>
<td width="33%"><img src="docs/themes/e1920-light.jpg" alt="1920s theme scene"><br>1920s</td>
<td width="33%"><img src="docs/themes/e1930-light.jpg" alt="1930s theme scene"><br>1930s</td>
<td width="33%"><img src="docs/themes/e1940-light.jpg" alt="1940s theme scene"><br>1940s</td>
</tr>
<tr>
<td width="33%"><img src="docs/themes/e1950-light.jpg" alt="1950s theme scene"><br>1950s</td>
<td width="33%"><img src="docs/themes/e1960-light.jpg" alt="1960s theme scene"><br>1960s</td>
<td width="33%"><img src="docs/themes/e1970-light.jpg" alt="1970s theme scene"><br>1970s</td>
</tr>
<tr>
<td width="33%"><img src="docs/themes/e1980-light.jpg" alt="1980s theme scene"><br>1980s</td>
<td width="33%"><img src="docs/themes/e1990-light.jpg" alt="1990s theme scene"><br>1990s</td>
<td width="33%"><img src="docs/themes/e2000-light.jpg" alt="2000s theme scene"><br>2000s</td>
</tr>
</table>

### Cinema

<table>
<tr>
<td width="33%"><img src="docs/themes/neon-dark.jpg" alt="Cyberpunk theme scene"><br>Cyberpunk</td>
<td width="33%"><img src="docs/themes/wilds-light.jpg" alt="Alien Jungle theme scene"><br>Alien Jungle</td>
<td width="33%"><img src="docs/themes/orbit-light.jpg" alt="Deep Space theme scene"><br>Deep Space</td>
</tr>
<tr>
<td width="33%"><img src="docs/themes/hotel-light.jpg" alt="Grand Hotel theme scene"><br>Grand Hotel</td>
<td width="33%"><img src="docs/themes/dunes-light.jpg" alt="Desert Planet theme scene"><br>Desert Planet</td>
</tr>
</table>

### Cities

<table>
<tr>
<td width="33%"><img src="docs/themes/tokyo-light.jpg" alt="Tokyo theme scene"><br>Tokyo</td>
<td width="33%"><img src="docs/themes/nyc-light.jpg" alt="New York theme scene"><br>New York</td>
<td width="33%"><img src="docs/themes/miami-light.jpg" alt="Miami theme scene"><br>Miami</td>
</tr>
<tr>
<td width="33%"><img src="docs/themes/sf-light.jpg" alt="San Francisco theme scene"><br>San Francisco</td>
<td width="33%"><img src="docs/themes/london-light.jpg" alt="London theme scene"><br>London</td>
<td width="33%"><img src="docs/themes/singapore-light.jpg" alt="Singapore theme scene"><br>Singapore</td>
</tr>
<tr>
<td width="33%"><img src="docs/themes/paris-light.jpg" alt="Paris theme scene"><br>Paris</td>
</tr>
</table>

### World

<table>
<tr>
<td width="33%"><img src="docs/themes/kyoto-light.jpg" alt="Rural Japan theme scene"><br>Rural Japan</td>
<td width="33%"><img src="docs/themes/ancientrome-light.jpg" alt="Ancient Rome theme scene"><br>Ancient Rome</td>
<td width="33%"><img src="docs/themes/rome-light.jpg" alt="Modern Rome theme scene"><br>Modern Rome</td>
</tr>
<tr>
<td width="33%"><img src="docs/themes/riviera-light.jpg" alt="Coastal Italy theme scene"><br>Coastal Italy</td>
</tr>
</table>

### Other

<table>
<tr>
<td width="33%"><img src="docs/themes/lab-light.jpg" alt="Laboratory theme scene"><br>Laboratory</td>
<td width="33%"><img src="docs/themes/market-dark.jpg" alt="Market Terminal theme scene"><br>Market Terminal</td>
<td width="33%"><img src="docs/themes/departures-light.jpg" alt="Airport theme scene"><br>Airport</td>
</tr>
<tr>
<td width="33%"><img src="docs/themes/observatory-light.jpg" alt="Observatory theme scene"><br>Observatory</td>
</tr>
</table>

## Changes

See the [changelog](CHANGELOG.md).

## License

[MIT](LICENSE)
