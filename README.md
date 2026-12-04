# hype-ui

Standalone UI suite for FiveM (ox_lib compatible): notifications, progress bar, text UI, alert and input dialogs, context and list menus, a radial menu and eight minigames, with a live settings panel (`/hypeui`) and a server-wide theme.

The repository ships a ready `web/dist`. After changing `web/src`, rebuild with `cd web && pnpm i && pnpm build` (node 26, pnpm 12).

## Docs

- [Installation](docs/installation.md)
- [Configuration](docs/configuration.md)
- [Theme and settings panel](docs/theme.md)
- [Notify](docs/notify.md)
- [Progress](docs/progress.md)
- [Text UI](docs/text-ui.md)
- [Alert dialog](docs/alert.md) (`alert`, ox alias `alertDialog`)
- [Input dialog](docs/input.md) (`input`, ox alias `inputDialog`)
- [Context menu](docs/context.md) (`registerContext`, `showContext`)
- [List menu](docs/menu.md) (`registerMenu`, `showMenu`)
- [Radial menu](docs/radial.md) (`registerRadial`, `addRadialItem`, `showRadialMenu`)
- [Minigames](docs/minigame.md) (`circleProgress`, `keyCircle`, `keySpam`, `numberSlide`, `pathFind`, `lightsOut`, `untangle`, `wordWiz`; ox alias `skillCheck`)

## ox_lib migration

Exports use the ox_lib names and data shapes, so a script only swaps `lib.x` for `exports['hype-ui']:x`. ox aliases: `alertDialog` / `closeAlertDialog` and `inputDialog` / `closeInputDialog` for the dialogs. `registerContext` / `showContext` and `registerMenu` / `showMenu` are the primary names, not aliases.
