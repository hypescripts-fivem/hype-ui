local RESOURCE = GetCurrentResourceName()
local FILE = 'data/theme.json'

local function load()
    local raw = LoadResourceFile(RESOURCE, FILE)
    if not raw or raw == '' then return HypeTheme.sanitize(nil) end

    local ok, decoded = pcall(json.decode, raw)
    if not ok then
        print(('^3[hype-ui] %s is corrupt, using defaults^7'):format(FILE))
        return HypeTheme.sanitize(nil)
    end

    return HypeTheme.sanitize(decoded)
end

local current = load()

local function getTheme()
    return current
end

local function merge(base, patch)
    local out = {}
    for k, v in pairs(base) do out[k] = v end

    for k, v in pairs(patch) do
        if type(v) == 'table' and type(out[k]) == 'table' then
            out[k] = merge(out[k], v)
        else
            out[k] = v
        end
    end

    return out
end

local function setTheme(theme, source)
    if source and not IsPlayerAceAllowed(source, 'hype-ui.admin') then return false end
    if type(theme) ~= 'table' then return false end

    local t = HypeTheme.sanitize(merge(current, theme))
    current = t
    TriggerClientEvent('hype-ui:theme', -1, t)

    if not SaveResourceFile(RESOURCE, FILE, json.encode(t), -1) then
        print('^1[hype-ui] could not write data/theme.json^7')
        return false
    end

    return true
end

local COOLDOWN = 1000
local lastSave = {}
local lastRequest = {}

local function tooSoon(list, src)
    local now = GetGameTimer()
    if list[src] and now - list[src] < COOLDOWN then return true end
    list[src] = now
    return false
end

local function personalKey(src)
    local id = GetPlayerIdentifierByType(src, 'license')
    return id and ('player:' .. id) or nil
end

local function getPersonal(src)
    if not HypeTheme.playerThemes then return nil end

    local key = personalKey(src)
    if not key then return nil end

    local raw = GetResourceKvpString(key)
    if not raw or raw == '' then return nil end

    local ok, decoded = pcall(json.decode, raw)
    if not ok or type(decoded) ~= 'table' then return nil end

    return HypeTheme.sanitize(decoded)
end

local function personalGate(src)
    if not HypeTheme.playerThemes then return nil end

    if tooSoon(lastSave, src) then
        TriggerClientEvent('hype-ui:theme:saveFailed', src)
        return nil
    end

    local key = personalKey(src)
    if not key then TriggerClientEvent('hype-ui:theme:saveFailed', src) end

    return key
end

AddEventHandler('playerDropped', function()
    lastSave[source] = nil
    lastRequest[source] = nil
end)

lib.callback.register('hype-ui:theme:get', function(src)
    return current, getPersonal(src)
end)

exports('getTheme', getTheme)
exports('setTheme', setTheme)

RegisterNetEvent('hype-ui:settings:request', function()
    local src = source
    if tooSoon(lastRequest, src) then return end

    local isAdmin = IsPlayerAceAllowed(src, 'hype-ui.admin')

    if not isAdmin and not HypeTheme.playerThemes then
        TriggerClientEvent('hype-ui:settings:denied', src)
        return
    end

    TriggerClientEvent('hype-ui:settings:open', src, {
        server = current,
        personal = getPersonal(src),
        isAdmin = isAdmin,
        playerThemes = HypeTheme.playerThemes,
    })
end)

RegisterNetEvent('hype-ui:theme:save', function(theme)
    setTheme(theme, source)
end)

RegisterNetEvent('hype-ui:theme:savePersonal', function(theme)
    local src = source
    if type(theme) ~= 'table' then return end

    local key = personalGate(src)
    if not key then return end

    local t = HypeTheme.sanitize(merge(getPersonal(src) or current, theme))
    SetResourceKvp(key, json.encode(t))
    TriggerClientEvent('hype-ui:theme:personal', src, t)
end)

RegisterNetEvent('hype-ui:theme:resetPersonal', function()
    local src = source

    local key = personalGate(src)
    if not key then return end

    DeleteResourceKvp(key)
    TriggerClientEvent('hype-ui:theme:personal', src, nil)
end)
