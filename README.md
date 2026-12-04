<div align="center">

<img src="tebex/thumbnail-1920x1080.png" alt="hype-ui" width="100%">

# hype-ui

**A standalone UI kit for FiveM**

Notifications, progress bars, text UI, alert and input dialogs, context and list menus, a radial wheel and eight minigames
in one resource. Every export also takes the ox_lib data shape, and the whole look is set from an in-game panel.

![FiveM](https://img.shields.io/badge/FiveM-cerulean-f40552?style=flat-square)
![Lua](https://img.shields.io/badge/Lua-5.4-2c2d72?style=flat-square&logo=lua)
![Framework](https://img.shields.io/badge/framework-standalone-5677fc?style=flat-square)
![Version](https://img.shields.io/badge/version-1.0.0-22c55e?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-eab308?style=flat-square)

[Features](#features) · [Installation](#installation) · [Configuration](#configuration) · [Controls](#controls) · [Developers](#developers)

</div>

---

## Features

| | |
| --- | --- |
| **Notifications** | Four styles: the ox card, a Dynamic Island capsule, a GTA-style ribbon and a compact ring timer. Success, error, info and warning, in eight screen positions. Can be sent from the server too. |
| **Progress bar** | Island capsule, segmented strip or a thin line, plus a circle variant. Animations, props, control locks and cancelling with <kbd>X</kbd> work like `lib.progressBar`. |
| **Text UI** | A key hint with a title, description and icon, in any of the eight positions. |
| **Alert dialog** | Header, markdown content and confirm / cancel buttons. Returns `'confirm'` or `'cancel'`. |
| **Input dialog** | Text, password, number, select, multi-select, checkbox, slider, date, date range, time, textarea and colour rows. Returns the values in row order. |
| **Context menu** | Mouse menus with submenus, progress rows, disabled options and a metadata panel on hover, in the ox_lib positions. |
| **List menu** | Keyboard menus like `lib.registerMenu`: scroll values, checkboxes, progress rows and the same callbacks. |
| **Radial menu** | A pie-slice wheel on <kbd>Z</kbd> with global items, registered submenus and three styles. |
| **Minigames** | Skill check, key circle, key spam, number slide, path find, lights out, untangle and word wiz. Each takes `easy`, `medium`, `hard` or your own settings, plus a round count, and returns `true` or `false`. |
| **Theme panel** | `/hypeui` opens ten ready-made themes and every setting: accent and surface colours, corners, scale, opacity, sound and each component's style, position and duration, all previewed live. Themes can be shared as a code. |
| **Player themes** | Players can save a theme of their own on top of the server default and go back to it with one button. Can be turned off in the config. |
| **Per-component toggles** | Turn off any component you don't use. Its exports warn once and do nothing, so other scripts keep working. |

**Look**

| Component | Styles |
| --- | --- |
| Notify | `ox`, `island`, `ribbon`, `ring` |
| Progress | `island`, `segments`, `line` |
| Radial | `ring`, `disc`, `wheel` |
| Alert / context | `panel`, `minimal` |
| Mode | dark, light |

## Requirements

| Type | Supported | Notes |
| --- | --- | --- |
| Required | [`ox_lib`](https://github.com/overextended/ox_lib/releases/latest) | The only dependency |
| Framework | Any | Standalone, no framework needed |

## Installation

**1. Download** or clone this repository and place it in your `resources` folder. It ships with a built `web/dist`, so there is nothing to build.

**2. Start it** in `server.cfg`, after `ox_lib`:

```cfg
setr ox:locale "en"     # en, tr

ensure ox_lib
ensure hype-ui
```

**3. Permissions.** Admins with `hype-ui.admin` edit the server theme in `/hypeui`:

```cfg
add_ace group.admin hype-ui.admin allow
```

**4. Rebuilding** (only if you change `web/src`): `cd web && pnpm i && pnpm build` (node 26, pnpm 12).

## Configuration

Everything lives in [`config/shared.lua`](config/shared.lua):

| Option | Description |
| --- | --- |
| `SettingsCommand` | Chat command that opens the settings panel (`'hypeui'`) |
| `PlayerThemes` | `true` lets players save their own theme, `false` shows everyone the server theme |
| `Components` | Set any of `notify`, `progress`, `textui`, `alert`, `input`, `context`, `menu`, `radial`, `minigames` to `false` to turn it off |
| `Debug` | Registers `/hypeui_test` for a quick in-game check of every component |

The look itself (accent, colours, corners, scale, styles and positions) is not in the config. It is the server theme, set in `/hypeui` and stored in `data/theme.json`. See [docs/theme.md](docs/theme.md).

## Controls

| Key | Action |
| --- | --- |
| <kbd>Z</kbd> | Open the radial menu |
| <kbd>X</kbd> | Cancel the current progress bar |
| <kbd>Esc</kbd> | Close a dialog or menu, or give up a minigame |
| `/hypeui` | Open the settings panel |
| `/hypeui_test [component]` | Show a component, e.g. `minigame circleProgress hard`. Only with `Debug = true` |

Both keys can be rebound in the GTA settings.

## Developers

Every export is a client export on `exports['hype-ui']` unless noted. They take the ox_lib data shapes, so moving a script over is a one-line change:

```lua
-- before
lib.notify({ title = 'Vehicle parked', description = 'Garage: Pillbox Hill', type = 'success' })

-- after
exports['hype-ui']:notify({ title = 'Vehicle parked', description = 'Garage: Pillbox Hill', type = 'success' })
```

| Component | Exports | Docs |
| --- | --- | --- |
| Notify | `notify(data)` | [notify.md](docs/notify.md) |
| Progress | `progressBar(data)`, `progressCircle(data)`, `cancelProgress()`, `progressActive()` | [progress.md](docs/progress.md) |
| Text UI | `showText(data)`, `hideText()`, `isTextOpen()` | [text-ui.md](docs/text-ui.md) |
| Alert | `alert(data)`, `closeAlert()` (ox: `alertDialog`, `closeAlertDialog`) | [alert.md](docs/alert.md) |
| Input | `input(heading, rows, options)`, `closeInput()` (ox: `inputDialog`, `closeInputDialog`) | [input.md](docs/input.md) |
| Context | `registerContext(menu)`, `showContext(id)`, `hideContext(onExit)`, `getOpenContextMenu()` | [context.md](docs/context.md) |
| List menu | `registerMenu(data, cb)`, `showMenu(id, startIndex)`, `hideMenu(onExit)`, `getOpenMenu()`, `setMenuOptions(id, options, index)` | [menu.md](docs/menu.md) |
| Radial | `addRadialItem`, `removeRadialItem`, `clearRadialItems`, `registerRadial`, `showRadialMenu`, `hideRadial`, `disableRadial`, `getCurrentRadialId` | [radial.md](docs/radial.md) |
| Minigames | `circleProgress`, `keyCircle`, `keySpam`, `numberSlide`, `pathFind`, `lightsOut`, `untangle`, `wordWiz`, `cancelMinigame()`, `minigameActive()` (ox: `skillCheck`) | [minigame.md](docs/minigame.md) |
| Theme | `getTheme()` (client and server), `setTheme(theme)` (server) | [theme.md](docs/theme.md) |

```lua
-- Client: a lockpick with three skill checks
local ok = exports['hype-ui']:circleProgress(3, 'medium')

if ok and exports['hype-ui']:progressBar({ duration = 5000, label = 'Picking the lock', canCancel = true }) then
    exports['hype-ui']:notify({ type = 'success', title = 'Unlocked' })
end
```

```lua
-- Server: a notification for one player
TriggerClientEvent('hype-ui:notify', source, { type = 'info', title = 'Payday', description = '$1,250 deposited' })
```

## Support

This project is free and will stay that way. If it saved you some time and you'd like to say thanks, you can buy me a coffee. Most of what comes in is passed on to stray animals, children fighting cancer and women affected by violence, so even a small coffee goes a long way.

<a href="https://buymeacoffee.com/vezironidev"><img src=".github/assets/bmc-button.svg" alt="Buy me a coffee" height="48"></a>

## License

Free and open source, released under the [MIT License](LICENSE).

<div align="center">
<sub>Made by <b>HypeScripts</b></sub>
</div>
