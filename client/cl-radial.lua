local isOpen = false
local isDisabled = false
local looping = false
local showId = 0

local globalItems = {}
local menus = {}
local history = {}
local currentRadial = nil
local rootRadial = nil
local shown = {}

local PAGE_ITEMS = 7

local function str(v)
    return type(v) == 'string' and v or nil
end

local function call(fn, ...)
    if not fn then return end

    local ok, err = pcall(fn, ...)
    if not ok then print(('^1[hype-ui] radial callback failed: %s^7'):format(tostring(err))) end
end

local function pickItem(item)
    if type(item) ~= 'table' then item = {} end

    local icon = item.icon
    if type(icon) == 'table' then icon = icon[2] end

    local label = item.label
    if type(label) == 'number' and HypeUI.finite(label) then label = tostring(label) end

    local badge = item.badge
    if type(badge) == 'number' then
        badge = HypeUI.finite(badge) and math.floor(badge) or nil
    elseif type(badge) ~= 'string' then
        badge = nil
    end

    return {
        label = str(label) or '',
        icon = str(icon),
        badge = badge,
        hasMenu = type(item.menu) == 'string',
    }
end

local function present(radial, option)
    local items = radial and radial.items or globalItems
    local out, list = {}, {}

    for i = 1, #items do
        if type(items[i]) == 'table' then
            list[#list + 1] = items[i]
            out[#out + 1] = pickItem(items[i])
        end
    end

    local page = 0
    if option then
        for i = 1, #list do
            if list[i].menu == option then
                page = #list > PAGE_ITEMS + 1 and math.floor((i - 1) / PAGE_ITEMS) or 0
                break
            end
        end
    end

    local payload = {
        id = showId + 1,
        items = out,
        sub = radial ~= nil and radial ~= rootRadial,
        page = page,
    }

    showId = payload.id
    currentRadial = radial
    shown = list

    HypeUI.send('radial:show', payload)
end

local function closeRadial(sendHide)
    if not isOpen then return end

    isOpen = false
    currentRadial, rootRadial, shown = nil, nil, {}
    history = {}
    HypeUI.focus('radial', false)
    if sendHide then HypeUI.send('radial:hide') end
end

local function hideRadial()
    closeRadial(true)
end

local function refreshRadial(menuId)
    if not isOpen then return end

    if currentRadial and menuId then
        if menuId == currentRadial.id then
            local fresh = menus[menuId]
            if not fresh then return hideRadial() end

            if rootRadial and rootRadial.id == menuId then rootRadial = fresh end
            return present(fresh)
        end

        for i = 1, #history do
            local entry = history[i]

            if entry.id == menuId then
                local parent = menus[entry.id]
                if not parent then return end

                for j = 1, #parent.items do
                    local it = parent.items[j]
                    if type(it) == 'table' and it.menu == currentRadial.id then return end
                end

                for j = #history, i, -1 do history[j] = nil end
                if rootRadial and rootRadial.id == parent.id then rootRadial = parent end
                return present(parent)
            end
        end

        return
    end

    history = {}
    present(nil)
end

local function startControlLoop()
    if looping then return end
    looping = true

    CreateThread(function()
        while isOpen do
            DisablePlayerFiring(cache.playerId, true)
            DisableControlAction(0, 1, true)
            DisableControlAction(0, 2, true)
            DisableControlAction(0, 142, true)
            DisableControlAction(2, 199, true)
            DisableControlAction(2, 200, true)
            Wait(0)
        end

        looping = false
    end)
end

local function onRadialOpen(id)
    local radial = id and menus[id]

    if isDisabled or (id and not radial) then return end
    if not HypeUI.enabled('radial') then return end

    if isOpen then
        if rootRadial == radial then return hideRadial() end

        local previous = rootRadial
        rootRadial = radial

        local ok, err = pcall(present, radial)
        if not ok then
            rootRadial = previous
            print(('^1[hype-ui] radial: %s^7'):format(tostring(err)))
            return
        end

        history = {}
        return
    end

    local items = radial and radial.items or globalItems
    local count = 0
    if type(items) == 'table' then
        for i = 1, #items do
            if type(items[i]) == 'table' then count = count + 1 end
        end
    end

    if count == 0 or not HypeUI.isReady() or HypeUI.modalOpen() or HypeUI.settingsOpen() or IsNuiFocused() or IsPauseMenuActive() or IsEntityDead(cache.ped) then
        return
    end

    HypeUI.closeOtherMenus('radial')

    rootRadial = radial
    local ok, err = pcall(present, radial)
    if not ok then
        rootRadial, currentRadial = nil, nil
        print(('^1[hype-ui] radial: %s^7'):format(tostring(err)))
        return
    end

    isOpen = true
    history = {}

    HypeUI.focus('radial', true, true)
    SetCursorLocation(0.5, 0.5)
    startControlLoop()
end

local function registerRadial(radial)
    if type(radial) ~= 'table' or type(radial.id) ~= 'string' then error('No radial id was provided.') end
    if type(radial.items) ~= 'table' then error('Radial items must be a table.') end

    radial.resource = GetInvokingResource()
    menus[radial.id] = radial

    if rootRadial and rootRadial.id == radial.id then rootRadial = radial end

    if currentRadial then refreshRadial(radial.id) end
end

local function getCurrentRadialId()
    return currentRadial and currentRadial.id
end

local function targetList(parentMenuId, what)
    if not parentMenuId then return globalItems end

    local parent = menus[parentMenuId]
    if not parent then error(('No radial %s with such parent id found.'):format(what)) end

    return parent.items
end

local function visible(parentMenuId)
    if not isOpen then return false end
    if parentMenuId then return currentRadial ~= nil and currentRadial.id == parentMenuId end
    return currentRadial == nil
end

local function addRadialItem(items, parentMenuId)
    local target = targetList(parentMenuId, 'submenu')
    local resource = GetInvokingResource()

    if type(items) ~= 'table' then error('No radial item was provided.') end
    if table.type(items) ~= 'array' then items = { items } end

    for i = 1, #items do
        if type(items[i]) ~= 'table' or type(items[i].id) ~= 'string' then
            error('Radial items need a string id.')
        end
    end

    for i = 1, #items do
        local item = items[i]
        item.resource = resource

        local replaced = false
        for j = 1, #target do
            if target[j].id == item.id then
                target[j], replaced = item, true
                break
            end
        end

        if not replaced then target[#target + 1] = item end
    end

    if visible(parentMenuId) then refreshRadial(parentMenuId) end
end

local function refreshOrHide(parentMenuId)
    if not visible(parentMenuId) then return end

    local items = parentMenuId and menus[parentMenuId].items or globalItems
    if #items == 0 then return hideRadial() end

    refreshRadial(parentMenuId)
end

local function removeRadialItem(id, parentMenuId)
    local target = targetList(parentMenuId, 'submenu')

    for i = 1, #target do
        if target[i].id == id then
            table.remove(target, i)
            break
        end
    end

    refreshOrHide(parentMenuId)
end

local function clearRadialItems()
    globalItems = {}
    refreshOrHide(nil)
end

local function disableRadial(state)
    isDisabled = state and true or false

    if isOpen and isDisabled then hideRadial() end
end

local function showRadialMenu(id)
    onRadialOpen(id)
end

local function current(data)
    return isOpen and type(data) == 'table' and data.id == showId
end

RegisterNUICallback('radial:select', function(data, cb)
    cb({})
    if not current(data) or type(data.index) ~= 'number' then return end

    local index = math.floor(data.index)
    local item = shown[index]
    if type(item) ~= 'table' then return end

    local menuId = currentRadial and currentRadial.id
    local resource = item.resource or (currentRadial and currentRadial.resource)

    if type(item.menu) == 'string' then
        local target = menus[item.menu]

        if target then
            local ok, err = pcall(present, target, nil)

            if ok then
                history[#history + 1] = { id = menuId, option = item.menu }
            else
                print(('^1[hype-ui] radial: %s^7'):format(tostring(err)))
            end
        else
            print(('^1[hype-ui] radial: no radial menu with id %s^7'):format(item.menu))
        end
    elseif not item.keepOpen then
        hideRadial()
    end

    local onSelect = item.onSelect

    if type(onSelect) == 'string' then
        local ok, err = pcall(function() return exports[resource][onSelect](0, menuId, index) end)
        if not ok then print(('^1[hype-ui] radial callback failed: %s^7'):format(tostring(err))) end
    elseif onSelect then
        call(onSelect, menuId, index)
    end
end)

RegisterNUICallback('radial:back', function(data, cb)
    cb({})
    if not current(data) then return end

    local last = history[#history]
    if not last then return end

    history[#history] = nil

    local parent = last.id and menus[last.id] or nil
    if last.id and not parent then
        history = {}
    end

    local ok, err = pcall(present, parent, last.option)
    if not ok then print(('^1[hype-ui] radial: %s^7'):format(tostring(err))) end
end)

RegisterNUICallback('radial:close', function(data, cb)
    cb({})
    if not current(data) then return end

    closeRadial(false)
end)

HypeUI.registerMenuCloser('radial', function() closeRadial(true) end)
RegisterCommand('hypeui_radial', function() onRadialOpen() end, false)
RegisterKeyMapping('hypeui_radial', locale('radial_open'), 'keyboard', 'Z')

exports('addRadialItem', addRadialItem)
exports('removeRadialItem', removeRadialItem)
exports('clearRadialItems', clearRadialItems)
exports('registerRadial', registerRadial)
exports('hideRadial', hideRadial)
exports('disableRadial', disableRadial)
exports('getCurrentRadialId', getCurrentRadialId)
exports('showRadialMenu', showRadialMenu)

AddEventHandler('onResourceStop', function(resource)
    local self = resource == GetCurrentResourceName()

    for i = #globalItems, 1, -1 do
        if self or globalItems[i].resource == resource then table.remove(globalItems, i) end
    end

    for id, radial in pairs(menus) do
        if self or radial.resource == resource then
            if isOpen and currentRadial == radial then hideRadial() end
            menus[id] = nil
        else
            for i = #radial.items, 1, -1 do
                if radial.items[i].resource == resource then table.remove(radial.items, i) end
            end
        end
    end

    if self then
        closeRadial(true)
    elseif isOpen then
        if currentRadial then
            if #currentRadial.items == 0 then hideRadial() else refreshRadial(currentRadial.id) end
        elseif #globalItems == 0 then
            hideRadial()
        else
            refreshRadial()
        end
    end
end)
