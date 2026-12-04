Config = {}

Config.Debug = false

Config.SettingsCommand = 'hypeui'

-- Players may save their own theme in the settings panel; false = everyone sees the server theme
Config.PlayerThemes = true

-- Set a component to false to turn it off; its exports then warn once and do nothing
Config.Components = {
    notify = true,
    progress = true,
    textui = true,
    alert = true,
    input = true,
    context = true,
    radial = true,
    menu = true,
    minigames = true,
}
