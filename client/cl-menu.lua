local menus = {}
local owners = {}
local openId = nil
local showId = 0
local looping = false

local function str(v)
    return type(v) == 'string' and v or nil
end

local function call(fn, ...)
    if not fn then return end

    local ok, err = pcall(fn, ...)
    if not ok then print(('^1[hype-ui] menu callback failed: %s^7'):format(tostring(err))) end
end

local function bool(v)
    if type(v) == 'boolean' then return v end
    return nil
end

local function scalar(v)
    local t = type(v)
    if t == 'string' then return v end
    if t == 'number' then return HypeUI.finite(v) and tostring(v) or nil end
    return nil
end

local function pickValues(values)
    if type(values) ~= 'table' then return nil end

    local out = {}
    for i = 1, #values do
        local v = values[i]
        if type(v) == 'table' then
            out[#out + 1] = { label = scalar(v.label) or '', description = str(v.description) }
        elseif scalar(v) then
            out[#out + 1] = { label = scalar(v) }
        end
    end

    return out
end

local function pickOption(option)
    if type(option) ~= 'table' then option = {} end

    local icon = option.icon
    if type(icon) == 'table' then icon = icon[2] end

    local progress = HypeUI.finite(option.progress)

    return {
        label = scalar(option.label) or '',
        description = str(option.description),
        icon = str(icon),
        iconColor = str(option.iconColor),
        progress = progress and math.min(100, math.max(0, progress)) or nil,
        values = pickValues(option.values),
        defaultIndex = HypeUI.finite(option.defaultIndex),
        checked = bool(option.checked),
        close = option.close ~= false,
    }
end

local function pickOptions(options)
    local out = {}
    if type(options) ~= 'table' then return out end

    for i = 1, #options do out[i] = pickOption(options[i]) end
    return out
end

local MENU_KEYS = { 172, 173, 174, 175, 176, 177, 18, 191, 194, 199, 200, 201, 202 }

local function startControlLoop()
    if looping then return end
    looping = true

    CreateThread(function()
        while openId do
            local menu = menus[openId]

            if menu then
                if menu.disableInput == nil or menu.disableInput then
                    DisablePlayerFiring(cache.playerId, true)
                    HudWeaponWheelIgnoreSelection()
                    DisableControlAction(0, 140, true)
                end

                if menu.disableInput ~= true then
                    for i = 1, #MENU_KEYS do DisableControlAction(0, MENU_KEYS[i], true) end
                end
            end

            Wait(0)
        end

        looping = false
    end)
end

local function closeMenu(callExit, sendHide, key)
    if not openId then return end

    local menu = menus[openId]
    openId = nil
    HypeUI.focus('menu', false)
    if sendHide then HypeUI.send('menu:hide') end

    if callExit and menu then call(menu.onClose, key) end
end

local function showMenu(id, startIndex)
    local data = menus[id]
    if not data then error(('No menu with id %s was found'):format(tostring(id))) end
    if type(data.options) ~= 'table' or #data.options == 0 then
        error(('Can\'t open empty menu with id %s'):format(id))
    end
    if not HypeUI.enabled('menu') or HypeUI.modalOpen() or HypeUI.settingsOpen() then return end
    if not HypeUI.requireReady() then return end

    HypeUI.closeOtherMenus('menu')

    local icon = data.icon
    if type(icon) == 'table' then icon = icon[2] end
    local payload = {
        id = showId + 1,
        title = str(data.title) or '',
        description = str(data.description),
        icon = str(icon),
        iconColor = str(data.iconColor),
        position = str(data.position),
        canClose = data.canClose ~= false,
        startIndex = HypeUI.finite(startIndex) and math.floor(startIndex) or 1,
        options = pickOptions(data.options),
    }

    showId = payload.id
    openId = id

    HypeUI.focus('menu', true, data.disableInput ~= true, false)
    HypeUI.send('menu:show', payload)
    startControlLoop()
end

local function registerMenu(data, cb)
    if type(data) ~= 'table' then error('No menu data was provided.') end
    if not data.id then error('No menu id was provided.') end
    if not data.title then error('No menu title was provided.') end
    if not data.options then error('No menu options were provided.') end

    data.cb = cb
    menus[data.id], owners[data.id] = data, GetInvokingResource()
end

local function hideMenu(onExit)
    closeMenu(onExit == true, true, nil)
end

local function getOpenMenu()
    return openId
end

local function setMenuOptions(id, options, index)
    local menu = menus[id]
    if not menu then error(('No menu with id %s was found'):format(tostring(id))) end

    if index then
        menu.options[index] = options
    else
        if type(options) ~= 'table' or not options[1] then error('Invalid override format used, expected table of options.') end
        menu.options = options
    end

    if openId == id then
        HypeUI.send('menu:setOptions', {
            id = showId,
            index = HypeUI.finite(index) and math.floor(index) or nil,
            options = pickOptions(menu.options),
        })
    end
end

local function current(data)
    return type(data) == 'table' and data.id == showId and openId ~= nil
end

local function selectedOption(data)
    if type(data.index) ~= 'number' then return nil end

    local index = math.floor(data.index)
    local option = menus[openId].options[index]
    if type(option) ~= 'table' then return nil end

    return option, index
end

local function scroll(data)
    return type(data.scrollIndex) == 'number' and math.floor(data.scrollIndex) or nil
end

RegisterNUICallback('menu:selected', function(data, cb)
    cb({})
    if not current(data) then return end

    local option, index = selectedOption(data)
    local menu = menus[openId]
    if not option or not menu.onSelected then return end

    local args, second = {}, scroll(data)
    if type(option.args) == 'table' then
        for k, v in pairs(option.args) do args[k] = v end
    end

    if type(option.values) == 'table' then
        if second then args.isScroll = true end
    elseif option.checked and type(data.checked) == 'boolean' then
        args.isCheck = true
        second = data.checked
    end

    call(menu.onSelected, index, second, args)
end)

RegisterNUICallback('menu:side', function(data, cb)
    cb({})
    if not current(data) then return end

    local option, index = selectedOption(data)
    local menu = menus[openId]
    if option then call(menu.onSideScroll, index, scroll(data), option.args) end
end)

RegisterNUICallback('menu:check', function(data, cb)
    cb({})
    if not current(data) or type(data.checked) ~= 'boolean' then return end

    local option, index = selectedOption(data)
    local menu = menus[openId]
    if option then call(menu.onCheck, index, data.checked, option.args) end
end)

RegisterNUICallback('menu:confirm', function(data, cb)
    cb({})
    if not current(data) then return end

    local option, index = selectedOption(data)
    if not option then return end

    local menu = menus[openId]

    if option.close ~= false then closeMenu(false, true) end

    call(menu.cb, index, scroll(data), option.args, bool(data.checked))
end)

RegisterNUICallback('menu:close', function(data, cb)
    cb({})
    if not current(data) then return end

    local menu = menus[openId]
    if menu and menu.canClose == false then return end

    local key = (data.key == 'Escape' or data.key == 'Backspace') and data.key or nil
    closeMenu(true, false, key)
end)

HypeUI.registerMenuCloser('menu', function() closeMenu(false, true) end)
exports('registerMenu', registerMenu)
exports('showMenu', showMenu)
exports('hideMenu', hideMenu)
exports('getOpenMenu', getOpenMenu)
exports('setMenuOptions', setMenuOptions)

AddEventHandler('onResourceStop', function(resource)
    local self = resource == GetCurrentResourceName()

    for id, owner in pairs(owners) do
        if self or owner == resource then
            if openId == id then closeMenu(false, true) end
            menus[id], owners[id] = nil, nil
        end
    end

    if self then closeMenu(false, true) end
end)
