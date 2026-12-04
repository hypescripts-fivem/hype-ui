local isOpen = false
local text = nil
local lastKey = nil
local owner = nil

local FIELDS = { 'title', 'description', 'keybind', 'icon', 'position' }

local function pick(source)
    local out = {}
    for i = 1, #FIELDS do
        local v = source[FIELDS[i]]
        local t = type(v)
        if t == 'string' or t == 'number' then out[FIELDS[i]] = v end
    end
    return out
end

local function signature(payload)
    local parts = {}
    for i = 1, #FIELDS do
        parts[i] = tostring(payload[FIELDS[i]] or '')
    end
    return table.concat(parts, '\31')
end

local function showText(data, options)
    if not HypeUI.enabled('textui') then return end

    local payload, shownText
    if type(data) == 'table' then
        payload = pick(data)
        shownText = tostring(payload.title or '')
    elseif type(data) == 'string' then
        payload = pick(type(options) == 'table' and options or {})
        payload.title = data
        shownText = data
    else
        return
    end

    owner = GetInvokingResource()
    local key = signature(payload)

    if isOpen and key == lastKey then return end

    isOpen, text, lastKey = true, shownText, key
    HypeUI.send('textui:show', payload)
end

local function hideText()
    if not isOpen then return end

    isOpen, text, lastKey, owner = false, nil, nil, nil
    HypeUI.send('textui:hide')
end

exports('showText', showText)
exports('hideText', hideText)

exports('isTextOpen', function()
    return isOpen, text
end)

AddEventHandler('onResourceStop', function(resource)
    if resource == GetCurrentResourceName() or (owner and resource == owner) then hideText() end
end)
