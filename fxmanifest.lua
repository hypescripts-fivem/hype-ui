fx_version 'cerulean'
game 'gta5'
lua54 'yes'

author 'HypeScripts'
description 'Standalone UI suite: notify, progress, dialogs, menus, radial, text UI and minigames'
version '1.0.0'

dependency 'ox_lib'

shared_scripts {
    '@ox_lib/init.lua',
    'config/shared.lua',
    'shared/theme.lua',
}

server_scripts {
    'server/sv-theme.lua',
}

ox_lib 'locale'

client_scripts {
    'client/cl-functions.lua',
    'client/cl-nui.lua',
    'client/cl-theme.lua',
    'client/cl-notify.lua',
    'client/cl-progress.lua',
    'client/cl-textui.lua',
    'client/cl-alert.lua',
    'client/cl-input.lua',
    'client/cl-context.lua',
    'client/cl-menu.lua',
    'client/cl-radial.lua',
    'client/cl-minigame.lua',
}

ui_page 'web/dist/index.html'

files {
    'web/dist/**/*',
    'locales/*.json',
}
