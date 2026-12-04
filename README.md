<div align="center">

<img src=".github/assets/thumbnail-1920x1080.png" alt="hype-ui" width="100%">

# hype-ui

**Free UI kit for FiveM**

Notifications, progress bars, text UI, alert and input dialogs, context and list menus, a radial wheel and eight minigames
in one resource. Every export takes the ox_lib data shape, and the whole look is set from an in-game panel.

![FiveM](https://img.shields.io/badge/FiveM-cerulean-f40552?style=flat-square)
![Lua](https://img.shields.io/badge/Lua-5.4-2c2d72?style=flat-square&logo=lua)
![Framework](https://img.shields.io/badge/framework-standalone-3b82f6?style=flat-square)
![Languages](https://img.shields.io/badge/languages-10-a855f7?style=flat-square)
![Version](https://img.shields.io/badge/version-1.0.0-22c55e?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-eab308?style=flat-square)

[Features](#features) · [Screenshots](#screenshots) · [Installation](#installation) · [Configuration](#configuration) · [Controls](#controls) · [Developers](#developers)

▶️ [Watch the trailer](https://youtu.be/VYjz-K_N6Sw)

</div>

---

## Support

This project is free and will stay that way. If it saved you some time and you'd like to say thanks, you can buy me a coffee. Most of what comes in is passed on to stray animals, children fighting cancer and women affected by violence, so even a small coffee goes a long way.

<a href="https://buymeacoffee.com/vezironidev"><img src=".github/assets/bmc-button.svg" alt="Buy me a coffee" height="48"></a>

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
| **10 languages** | English, Turkish, German, Spanish, French, Portuguese, Arabic, Chinese, Hindi and Bengali. |

## Screenshots

<table>
  <tr>
    <td colspan="2" align="center">
      <img src=".github/assets/screenshots/settings.png" alt="Theme panel"><br>
      <sub>Theme panel with live preview</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src=".github/assets/screenshots/notify-ox.png" alt="Notify: ox"><br>
      <sub>Notify: ox</sub>
    </td>
    <td width="50%" align="center">
      <img src=".github/assets/screenshots/notify-island.png" alt="Notify: island"><br>
      <sub>Notify: island</sub><br><br>
      <img src=".github/assets/screenshots/notify-ribbon.png" alt="Notify: ribbon"><br>
      <sub>Notify: ribbon</sub><br><br>
      <img src=".github/assets/screenshots/notify-ring.png" alt="Notify: ring" width="60%"><br>
      <sub>Notify: ring</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src=".github/assets/screenshots/progress-island.png" alt="Progress: island"><br>
      <sub>Progress: island</sub><br><br>
      <img src=".github/assets/screenshots/progress-segments.png" alt="Progress: segments"><br>
      <sub>Progress: segments</sub><br><br>
      <img src=".github/assets/screenshots/progress-line.png" alt="Progress: line"><br>
      <sub>Progress: line</sub>
    </td>
    <td width="50%" align="center">
      <img src=".github/assets/screenshots/textui.png" alt="Text UI" width="70%"><br>
      <sub>Text UI</sub><br><br>
      <img src=".github/assets/screenshots/alert.png" alt="Alert dialog"><br>
      <sub>Alert dialog</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src=".github/assets/screenshots/input.png" alt="Input dialog"><br>
      <sub>Input dialog</sub>
    </td>
    <td width="50%" align="center">
      <img src=".github/assets/screenshots/menu.png" alt="List menu"><br>
      <sub>List menu</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src=".github/assets/screenshots/context.png" alt="Context menu"><br>
      <sub>Context menu with metadata</sub>
    </td>
    <td width="50%" align="center">
      <img src=".github/assets/screenshots/radial.png" alt="Radial menu"><br>
      <sub>Radial menu</sub>
    </td>
  </tr>
</table>

<details>
<summary><b>Minigames</b></summary>

<table>
  <tr>
    <td width="25%" align="center">
      <img src=".github/assets/screenshots/minigame-circleProgress.png" alt="Skill check"><br>
      <sub>Skill check</sub>
    </td>
    <td width="25%" align="center">
      <img src=".github/assets/screenshots/minigame-keyCircle.png" alt="Key circle"><br>
      <sub>Key circle</sub>
    </td>
    <td width="25%" align="center">
      <img src=".github/assets/screenshots/minigame-keySpam.png" alt="Key spam"><br>
      <sub>Key spam</sub>
    </td>
    <td width="25%" align="center">
      <img src=".github/assets/screenshots/minigame-numberSlide.png" alt="Number slide"><br>
      <sub>Number slide</sub>
    </td>
  </tr>
  <tr>
    <td width="25%" align="center">
      <img src=".github/assets/screenshots/minigame-pathFind.png" alt="Path find"><br>
      <sub>Path find</sub>
    </td>
    <td width="25%" align="center">
      <img src=".github/assets/screenshots/minigame-lightsOut.png" alt="Lights out"><br>
      <sub>Lights out</sub>
    </td>
    <td width="25%" align="center">
      <img src=".github/assets/screenshots/minigame-untangle.png" alt="Untangle"><br>
      <sub>Untangle</sub>
    </td>
    <td width="25%" align="center">
      <img src=".github/assets/screenshots/minigame-wordWiz.png" alt="Word wiz"><br>
      <sub>Word wiz</sub>
    </td>
  </tr>
</table>

</details>

**Styles**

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
| Framework | Any | Standalone, works with ESX, QBCore, Qbox or no framework |

## Installation

> [!IMPORTANT]
> Start `hype-ui` after `ox_lib`. The resource ships with a built `web/dist`, so there is nothing to build.

**1. Download** the [latest release](https://github.com/hypescripts-fivem/hype-ui) and place it in your `resources` folder.

**2. Start it** in `server.cfg`:

```cfg
setr ox:locale "en"     # en, tr, de, es, fr, pt, ar, zh, hi, bn

ensure ox_lib
ensure hype-ui
```

**3. Permissions.** Admins with `hype-ui.admin` edit the server theme in `/hypeui`:

```cfg
add_ace group.admin hype-ui.admin allow
```

<details>
<summary><b>4. Rebuilding the UI</b> (only if you change <code>web/src</code>)</summary>

```sh
cd web
pnpm i
pnpm build
```

Node 26 and pnpm 12.

</details>

## Configuration

Everything lives in [`config/shared.lua`](config/shared.lua):

| Option | Description |
| --- | --- |
| `SettingsCommand` | Chat command that opens the settings panel (`'hypeui'`) |
| `PlayerThemes` | `true` lets players save their own theme, `false` shows everyone the server theme |
| `Components` | Set any of `notify`, `progress`, `textui`, `alert`, `input`, `context`, `menu`, `radial`, `minigames` to `false` to turn it off |
| `Debug` | Registers `/hypeui_test` for a quick in-game check of every component |

The look itself (accent, colours, corners, scale, styles and positions) is not in the config. It is the server theme, set in `/hypeui` and stored in `data/theme.json`.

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

| Component | Exports |
| --- | --- |
| Notify | `notify(data)` |
| Progress | `progressBar(data)`, `progressCircle(data)`, `cancelProgress()`, `progressActive()` |
| Text UI | `showText(data)`, `hideText()`, `isTextOpen()` |
| Alert | `alert(data)`, `closeAlert()` (ox: `alertDialog`, `closeAlertDialog`) |
| Input | `input(heading, rows, options)`, `closeInput()` (ox: `inputDialog`, `closeInputDialog`) |
| Context | `registerContext(menu)`, `showContext(id)`, `hideContext(onExit)`, `getOpenContextMenu()` |
| List menu | `registerMenu(data, cb)`, `showMenu(id, startIndex)`, `hideMenu(onExit)`, `getOpenMenu()`, `setMenuOptions(id, options, index)` |
| Radial | `addRadialItem`, `removeRadialItem`, `clearRadialItems`, `registerRadial`, `showRadialMenu`, `hideRadial`, `disableRadial`, `getCurrentRadialId` |
| Minigames | `circleProgress`, `keyCircle`, `keySpam`, `numberSlide`, `pathFind`, `lightsOut`, `untangle`, `wordWiz`, `cancelMinigame()`, `minigameActive()` (ox: `skillCheck`) |
| Theme | `getTheme()` (client and server), `setTheme(theme)` (server) |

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

Per-component guides live in [`docs/`](docs).

## More free scripts

| Script | Link |
| --- | --- |
| MDT (police) | [hype-mdt-demo](https://github.com/hypescripts-fivem/hype-mdt-demo) |
| Radio | [hype-radio](https://github.com/hypescripts-fivem/hype-radio) |
| GPS | [hype-gps](https://github.com/hypescripts-fivem/hype-gps) |
| Dispatch | [hype-dispatch](https://github.com/hypescripts-fivem/hype-dispatch) |
| Bodycam | [hype-bodycam](https://github.com/hypescripts-fivem/hype-bodycam) |
| Detector | [hype-dedector](https://github.com/hypescripts-fivem/hype-dedector) |
| CCTV / Camera | [hype-camera](https://github.com/hypescripts-fivem/hype-camera) |

## License

Free and open source, released under the [MIT License](LICENSE).

<div align="center">
<sub>Made by <b>HypeScripts</b> · <a href="https://hypescripts.net">hypescripts.net</a></sub>
</div>
