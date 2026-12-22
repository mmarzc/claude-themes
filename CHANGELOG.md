# Changelog

## 0.4.0

### Fixed

- Opening a sidebar or a side pane no longer stretches the scene. Each side of it slides to
  stay beside the chat, and nothing smears behind the panels.
- The scene stays put when a question or an approval takes the place of the prompt box.
- The picker is one line at every width. Where space is short, controls leave it whole
  instead of wrapping.
- New York and San Francisco: the street and shore join up across wide windows.
- 1940s and 1950s: tall windows show the wall, not a stack of ceiling beams.
- 1990s and 2000s: the furniture stands on a floor in wide windows.
- Coastal Italy: the sea stays in view in wide windows.
- No theme leaves a bare strip at the bottom of the window, up to 32:9.
- The picker shows your saved theme before the first message of a new chat.
- Terminal sessions, which cannot show themes, get no picker and no sounds.

### Added

- **Themes on and off.** `/tune off`, `/tune on`, or the button in the gallery.
- **Favorites.** A list of your own beside the categories; the arrows and Rotate stay in it.
- **Scene strength.** Vivid, Balanced or Calm.
- **New chats open with** your last theme, or a surprise.
- Rotate is remembered, and a category reopens on the theme you last used in it.
- The gallery replaces the program guide: click a picture to use it, with every setting below.

### Changed

- `/guide` is now `/themes`; `/tune guide` still works.
- Souvenirs are saved in `theme-souvenirs/`. Earlier cards stay where they are.

## 0.3.0

- First public release.
