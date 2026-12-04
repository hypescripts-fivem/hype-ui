CurrentTheme = HypeTheme.sanitize(nil)

local serverTheme, personalTheme = nil, nil

local function apply()
    CurrentTheme = HypeTheme.effective(serverTheme, personalTheme, HypeTheme.playerThemes)
    HypeUI.send('theme:set', CurrentTheme)
    HypeUI.themeLoaded()
end

AddEventHandler('onClientResourceStart', function(name)
    if name ~= GetCurrentResourceName() then return end

    local ok, s, p = pcall(lib.callback.await, 'hype-ui:theme:get', false)

    if not ok then
        print(('^3[hype-ui] theme fetch failed (%s), using defaults^7'):format(tostring(s)))
        s, p = nil, nil
    end

    serverTheme, personalTheme = s, p
    apply()
end)

RegisterNetEvent('hype-ui:theme', function(t)
    serverTheme = t
    apply()
end)

local settingsOpen = false

RegisterNetEvent('hype-ui:theme:personal', function(t)
    personalTheme = t
    apply()
    if settingsOpen then HypeUI.send('settings:personal', t or false) end
end)

exports('getTheme', function()
    return CurrentTheme
end)

lib.locale()

local function closeSettings()
    if not settingsOpen then return end

    settingsOpen = false
    HypeUI.setSettingsOpen(false)
    HypeUI.focus('settings', false)
end

HypeUI.registerResetHook(closeSettings)

RegisterCommand(Config.SettingsCommand, function()
    TriggerServerEvent('hype-ui:settings:request')
end, false)

RegisterNetEvent('hype-ui:settings:open', function(data)
    if not HypeUI.isReady() then
        lib.notify({ type = 'error', description = locale('ui_not_ready') })
        return
    end

    settingsOpen = true
    HypeUI.setSettingsOpen(true)
    data = type(data) == 'table' and data or {}
    HypeUI.send('settings:open', {
        server = HypeTheme.sanitize(data.server),
        personal = type(data.personal) == 'table' and HypeTheme.sanitize(data.personal) or nil,
        isAdmin = data.isAdmin == true,
        playerThemes = data.playerThemes == true,
    })
    HypeUI.focus('settings', true)
end)

RegisterNetEvent('hype-ui:theme:saveFailed', function()
    if settingsOpen then HypeUI.send('settings:personalFailed', {}) end
    if not HypeUI.enabled('notify') then return end
    HypeUI.send('notify', { type = 'error', description = locale('theme_save_failed') })
end)

RegisterNetEvent('hype-ui:settings:denied', function()
    if not HypeUI.enabled('notify') then return end
    HypeUI.send('notify', { type = 'error', description = locale('no_permission') })
end)

RegisterNUICallback('settings:save', function(data, cb)
    cb({})
    if settingsOpen and type(data) == 'table' then TriggerServerEvent('hype-ui:theme:save', data) end
end)

RegisterNUICallback('settings:savePersonal', function(data, cb)
    cb({})
    if settingsOpen and type(data) == 'table' then TriggerServerEvent('hype-ui:theme:savePersonal', data) end
end)

RegisterNUICallback('settings:resetPersonal', function(_, cb)
    cb({})
    if settingsOpen then TriggerServerEvent('hype-ui:theme:resetPersonal') end
end)

RegisterNUICallback('settings:close', function(_, cb)
    cb({})
    closeSettings()
end)

if Config.Debug then
    RegisterCommand('hypeui_test', function(_, args)
        local what = args[1]

        if what == 'notify' then
            HypeUI.send('notify', { type = 'success', title = 'hype-ui', description = 'Test notification' })
        elseif what == 'progress' then
            exports[GetCurrentResourceName()]:progressBar({ duration = 4000, label = 'Test progress', canCancel = true })
        elseif what == 'textui' then
            exports[GetCurrentResourceName()]:showText({ title = 'Open the door', icon = 'door-open', keybind = 'E' })
            SetTimeout(4000, function() exports[GetCurrentResourceName()]:hideText() end)
        elseif what == 'alert' then
            CreateThread(function()
                local r = exports[GetCurrentResourceName()]:alert({
                    header = 'Sell vehicle?',
                    content = 'The Sultan RS will be sold for **$42,000**.\nThis cannot be undone.',
                    cancel = true,
                    type = 'warning',
                    labels = { confirm = 'Sell' },
                })
                print('alert ->', json.encode(r))
            end)
        elseif what == 'input' then
            CreateThread(function()
                local opts = {
                    { value = 'a', label = 'Option A' },
                    { value = 'b', label = 'Option B' },
                    { value = 'c', label = 'Option C' },
                }
                local r = exports[GetCurrentResourceName()]:input({
                    title = 'Create character',
                    subtitle = 'All row types',
                    allowCancel = true,
                    options = {
                        { type = 'input', label = 'Name', description = 'Your full name', required = true, icon = 'user' },
                        { type = 'input', label = 'Password', password = true },
                        { type = 'number', label = 'Age', min = 18, max = 99, default = 25 },
                        { type = 'checkbox', label = 'I accept the terms', required = true },
                        { type = 'select', label = 'City', options = opts, default = 'a' },
                        { type = 'multi-select', label = 'Skills', options = opts, maxSelectedValues = 2 },
                        { type = 'slider', label = 'Level', min = 0, max = 10, default = 3 },
                        { type = 'date', label = 'Birth date', returnString = true, format = 'DD/MM/YYYY' },
                        { type = 'date-range', label = 'Date range' },
                        { type = 'time', label = 'Time', default = '12:00' },
                        { type = 'textarea', label = 'Biography', maxLength = 200 },
                        { type = 'color', label = 'Colour', default = '#3b82f6' },
                    },
                })
                print('input ->', json.encode(r))
            end)
        elseif what == 'context' then
            local res = exports[GetCurrentResourceName()]
            res:registerContext({
                {
                    id = 'hypeui_test_ctx',
                    title = 'Vehicle interaction',
                    description = 'Sultan RS - HYPE 042',
                    icon = 'car',
                    position = 'top-right',
                    options = {
                        {
                            title = 'Vehicle info', description = 'Plate, owner, status', icon = 'car',
                            metadata = { { label = 'Plate', value = 'HYPE 042' }, { label = 'Engine', value = 87, progress = 87 } },
                            onSelect = function() print('context -> Vehicle info') end,
                        },
                        { title = 'Repair', description = 'Submenu', icon = 'wrench', menu = 'hypeui_test_ctx_sub' },
                        { title = 'Fuel', description = 'Tank level', icon = 'fuel', progress = 62, onSelect = function() print('context -> Fuel') end },
                        { title = 'Tow', description = 'No permission', icon = 'ban', disabled = true },
                    },
                },
                {
                    id = 'hypeui_test_ctx_sub',
                    title = 'Repair',
                    menu = 'hypeui_test_ctx',
                    options = {
                        { title = 'Engine', description = 'Repair the engine', onSelect = function() print('context -> Engine') end },
                        { title = 'Tyres', description = 'Replace all 4 tyres', onSelect = function() print('context -> Tyres') end },
                    },
                },
            })
            res:showContext('hypeui_test_ctx')
        elseif what == 'menu' then
            local res = exports[GetCurrentResourceName()]
            res:registerMenu({
                id = 'hypeui_test_menu',
                title = 'Vehicle menu',
                description = 'Sultan RS',
                icon = 'sliders-horizontal',
                onSideScroll = function(selected, scrollIndex) print('menu scroll ->', selected, scrollIndex) end,
                onSelected = function(selected, scrollIndex) print('menu selected ->', selected, scrollIndex) end,
                onCheck = function(selected, checked) print('menu check ->', selected, checked) end,
                onClose = function(key) print('menu close ->', key) end,
                options = {
                    { label = 'Vehicle colour', icon = 'car', values = { 'Black', 'White', 'Red', 'Blue' }, description = 'Pick the main colour' },
                    { label = 'Headlights', icon = 'lightbulb', checked = true, description = 'Toggle xenon headlights' },
                    { label = 'Wheels', icon = 'circle-dot', defaultIndex = 3, values = { { label = 'Sport', description = 'Light alloy' }, { label = 'Off-road', description = 'Thick tyres' }, { label = 'Classic', description = 'Chrome' } } },
                    { label = 'Fuel', icon = 'fuel', progress = 62, description = 'Tank level' },
                    { label = 'Repair', icon = 'wrench', description = '$250 - repairs the engine' },
                    { label = 'Wash', icon = 'droplets', description = '$50' },
                    { label = 'Secondary colour', icon = 'palette', defaultIndex = 3, values = { 'Black', 'Grey', 'Gold' } },
                    { label = 'Horn', icon = 'volume-2', values = { '1', '2', '3', '4', '5' } },
                    { label = 'Window tint', icon = 'square', checked = false },
                },
            }, function(selected, scrollIndex, args, checked)
                print('menu confirm ->', selected, scrollIndex, json.encode(args), checked)
            end)
            res:showMenu('hypeui_test_menu')
        elseif what == 'radial' then
            local res = exports[GetCurrentResourceName()]
            local function pick(label)
                return function(menuId, index) print('radial ->', label, menuId, index) end
            end
            res:registerRadial({
                id = 'hypeui_test_radial',
                items = {
                    { id = 'vehicle', label = 'Vehicle', icon = 'car', onSelect = pick('Vehicle') },
                    { id = 'personal', label = 'Personal', icon = 'user', onSelect = pick('Personal') },
                    { id = 'job', label = 'Job', icon = 'briefcase', onSelect = pick('Job') },
                    { id = 'home', label = 'Home', icon = 'house', onSelect = pick('Home') },
                    { id = 'messages', label = 'Messages', icon = 'mail', badge = 3, onSelect = pick('Messages') },
                    { id = 'more', label = 'Submenu', icon = 'folder', menu = 'hypeui_test_radial_sub' },
                },
            })
            res:registerRadial({
                id = 'hypeui_test_radial_sub',
                items = {
                    { id = 'a', label = 'Item A', icon = 'star', onSelect = pick('Item A') },
                    { id = 'b', label = 'Item B', icon = 'star', onSelect = pick('Item B') },
                    { id = 'c', label = 'Item C', icon = 'star', onSelect = pick('Item C') },
                    { id = 'd', label = 'Item D', icon = 'star', onSelect = pick('Item D') },
                },
            })
            res:showRadialMenu('hypeui_test_radial')
        elseif what == 'minigame' then
            local game, difficulty = args[2] or 'circleProgress', args[3] or 'medium'
            CreateThread(function()
                local res = exports[GetCurrentResourceName()]
                local ok, r = pcall(function() return res[game](res, { difficulty = difficulty }) end)
                print(('minigame %s (%s) -> %s'):format(game, difficulty, ok and tostring(r) or ('error: ' .. tostring(r))))
            end)
        else
            print('usage: /hypeui_test notify|progress|textui|alert|input|context|menu|radial|minigame [game] [easy|medium|hard]')
        end
    end, false)
end
