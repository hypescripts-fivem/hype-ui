local menus = {}
local owners = {}
local openId = nil
local openItems = nil
local showId = 0

local function str(v)
    return type(v) == 'string' and v or nil
end

local function bool(v)
    if type(v) == 'boolean' then return v end
    return nil
end

local function call(fn, ...)
    if not fn then return end

    local ok, err = pcall(fn, ...)
    if not ok then print(('^1[hype-ui] context callback failed: %s^7'):format(tostring(err))) end
end

local function scalar(v)
    local t = type(v)
    if t == 'string' then return v end
    if t == 'number' or t == 'boolean' then return tostring(v) end
    return nil
end

local function percent(v)
    v = HypeUI.finite(v)
    return v and math.min(100, math.max(0, v)) or nil
end

local function metaRow(label, value, progress, colorScheme)
    return {
        label = scalar(label) or '',
        value = scalar(value) or '',
        progress = percent(progress),
        colorScheme = str(colorScheme),
    }
end

local function pickMetadata(meta)
    if type(meta) == 'string' then return { metaRow(meta) } end
    if type(meta) ~= 'table' then return nil end

    local rows = {}

    if #meta > 0 then
        for i = 1, #meta do
            local m = meta[i]
            if type(m) == 'table' then
                rows[#rows + 1] = metaRow(m.label, m.value, m.progress, m.colorScheme)
            elseif scalar(m) then
                rows[#rows + 1] = metaRow(m)
            end
        end
    else
        local keys = {}
        for k in pairs(meta) do
            if type(k) == 'string' then keys[#keys + 1] = k end
        end
        table.sort(keys)
        for i = 1, #keys do rows[#rows + 1] = metaRow(keys[i], meta[keys[i]]) end
    end

    return rows
end

local function pickItem(item, key)
    local icon = item.icon
    if type(icon) == 'table' then icon = icon[2] end

    local hasMenu = type(item.menu) == 'string'
    local arrow = bool(item.arrow)
    if arrow == nil then arrow = hasMenu end

    return {
        title = str(item.title) or key or '',
        description = str(item.description),
        icon = str(icon),
        iconColor = str(item.iconColor),
        image = str(item.image),
        progress = percent(item.progress),
        colorScheme = str(item.colorScheme),
        arrow = arrow,
        disabled = item.disabled == true,
        readOnly = item.readOnly == true,
        hasMenu = hasMenu,
        metadata = pickMetadata(item.metadata),
    }
end

local function collect(options)
    local items, out = {}, {}
    if type(options) ~= 'table' then return items, out end

    if #options > 0 or next(options) == nil then
        for i = 1, #options do
            if type(options[i]) == 'table' then
                items[#items + 1] = options[i]
                out[#out + 1] = pickItem(options[i])
            end
        end
    else
        local keys = {}
        for k, v in pairs(options) do
            if type(k) == 'string' and type(v) == 'table' then keys[#keys + 1] = k end
        end
        table.sort(keys)
        for i = 1, #keys do
            items[#items + 1] = options[keys[i]]
            out[#out + 1] = pickItem(options[keys[i]], keys[i])
        end
    end

    return items, out
end

local function closeContext(callExit, sendHide)
    if not openId then return end

    local menu = menus[openId]
    openId, openItems = nil, nil
    HypeUI.focus('context', false)
    if sendHide then HypeUI.send('context:hide') end

    if callExit and menu then call(menu.onExit) end
end

local function showContext(id)
    local data = menus[id]
    if not data then error('No context menu of such id found.') end
    if not HypeUI.enabled('context') then return end
    if not HypeUI.requireReady() or HypeUI.modalOpen() or HypeUI.settingsOpen() then return end

    HypeUI.closeOtherMenus('context')

    local items, out = collect(data.options)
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
        hasParent = type(data.menu) == 'string',
        options = out,
    }

    showId = payload.id
    openId, openItems = id, items

    HypeUI.focus('context', true)
    HypeUI.send('context:show', payload)
end

local function registerContext(context)
    if type(context) ~= 'table' then return end

    local owner = GetInvokingResource()

    if type(context.id) == 'string' then
        menus[context.id], owners[context.id] = context, owner
        return
    end

    for i = 1, #context do
        local c = context[i]
        if type(c) == 'table' and type(c.id) == 'string' then
            menus[c.id], owners[c.id] = c, owner
        end
    end
end

local function hideContext(onExit)
    closeContext(onExit == true, true)
end

local function getOpenContextMenu()
    return openId
end

local function current(data)
    return type(data) == 'table' and data.id == showId and openId ~= nil
end

RegisterNUICallback('context:select', function(data, cb)
    cb({})
    if not current(data) or type(data.index) ~= 'number' then return end

    local item = openItems[math.floor(data.index) + 1]
    if not item or item.disabled == true or item.readOnly == true then return end

    if type(item.menu) == 'string' then
        local ok, err = pcall(showContext, item.menu)
        if not ok then print(('^1[hype-ui] context: %s^7'):format(tostring(err))) end
        return
    end

    if not item.onSelect and not item.event and not item.serverEvent then return end

    closeContext(false, true)

    call(item.onSelect, item.args)
    if item.event then TriggerEvent(item.event, item.args) end
    if item.serverEvent then TriggerServerEvent(item.serverEvent, item.args) end
end)

RegisterNUICallback('context:back', function(data, cb)
    cb({})
    if not current(data) then return end

    local menu = menus[openId]
    if not menu or type(menu.menu) ~= 'string' then return end

    call(menu.onBack)

    local ok, err = pcall(showContext, menu.menu)
    if not ok then print(('^1[hype-ui] context: %s^7'):format(tostring(err))) end
end)

RegisterNUICallback('context:close', function(data, cb)
    cb({})
    if not current(data) then return end

    local menu = menus[openId]
    if menu and menu.canClose == false then return end

    closeContext(true, false)
end)

HypeUI.registerMenuCloser('context', function() closeContext(false, true) end)
exports('registerContext', registerContext)
exports('showContext', showContext)
exports('hideContext', hideContext)
exports('getOpenContextMenu', getOpenContextMenu)

AddEventHandler('onResourceStop', function(resource)
    local self = resource == GetCurrentResourceName()

    for id, owner in pairs(owners) do
        if self or owner == resource then
            if openId == id then closeContext(false, true) end
            menus[id], owners[id] = nil, nil
        end
    end

    if self then closeContext(false, true) end
end)
