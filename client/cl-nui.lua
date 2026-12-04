HypeUI = HypeUI or {}

local ready = false
local queue = {}
local warned = {}
local focusOwners = {}
local themeKnown = false
local flushPending = false
local MAX_QUEUE = 100

local function dispatch(action, payload)
    SendNUIMessage({ action = action, payload = payload })
end

function HypeUI.send(action, payload)
    if not ready then
        queue[#queue + 1] = { action = action, payload = payload }
        if #queue > MAX_QUEUE then table.remove(queue, 1) end
        return
    end

    dispatch(action, payload)
end

function HypeUI.finite(v)
    if type(v) == 'number' and v == v and v ~= math.huge and v ~= -math.huge then return v end
    return nil
end

function HypeUI.enabled(name)
    if Config.Components[name] then return true end

    if not warned[name] then
        warned[name] = true
        print(('^3[hype-ui] %s is disabled in config^7'):format(name))
    end

    return false
end

local function applyFocus()
    local any, keepInput, cursor = false, true, false

    for _, wish in pairs(focusOwners) do
        any = true
        if not wish.keepInput then keepInput = false end
        if wish.cursor then cursor = true end
    end

    if any then
        SetNuiFocus(true, cursor)
        SetNuiFocusKeepInput(keepInput)
    else
        SetNuiFocusKeepInput(false)
        SetNuiFocus(false, false)
    end
end

function HypeUI.focus(owner, state, keepInput, cursor)
    if state then
        focusOwners[owner] = { keepInput = keepInput == true, cursor = cursor ~= false }
    elseif focusOwners[owner] ~= nil then
        focusOwners[owner] = nil
    else
        return
    end

    applyFocus()
end

local modals = {}

function HypeUI.setModal(name, open)
    modals[name] = open or nil

    if open then HypeUI.closeMenu('radial') end
end

function HypeUI.modalOpen()
    return next(modals) ~= nil
end

local menuClosers = {}

function HypeUI.registerMenuCloser(name, fn)
    menuClosers[name] = fn
end

function HypeUI.closeMenu(name)
    local fn = menuClosers[name]
    if not fn then return end

    local ok, err = pcall(fn)
    if not ok then print(('^1[hype-ui] closing %s failed: %s^7'):format(name, tostring(err))) end
end

function HypeUI.closeOtherMenus(except)
    for name, fn in pairs(menuClosers) do
        if name ~= except then
            local ok, err = pcall(fn)
            if not ok then print(('^1[hype-ui] closing %s failed: %s^7'):format(name, tostring(err))) end
        end
    end
end

local settingsOpen = false

function HypeUI.setSettingsOpen(open)
    settingsOpen = open == true
end

function HypeUI.settingsOpen()
    return settingsOpen
end

local resetHooks = {}

function HypeUI.registerResetHook(fn)
    resetHooks[#resetHooks + 1] = fn
end

local function resetAll()
    HypeUI.closeOtherMenus('')

    for i = 1, #resetHooks do
        local ok, err = pcall(resetHooks[i])
        if not ok then print(('^1[hype-ui] reset failed: %s^7'):format(tostring(err))) end
    end

    modals = {}
    HypeUI.releaseAll()
end

local notReadyWarned = false

function HypeUI.requireReady()
    if ready then return true end

    if not notReadyWarned then
        notReadyWarned = true
        print('^3[hype-ui] UI not ready^7')
    end

    return false
end

function HypeUI.releaseAll()
    focusOwners = {}
    applyFocus()
end

local function loadUiLocale()
    local ok, data = pcall(lib.loadJson, ('locales.%s'):format(lib.getLocaleKey()))

    if not ok or type(data) ~= 'table' then
        ok, data = pcall(lib.loadJson, 'locales.en')
    end

    return ok and type(data) == 'table' and data.ui or {}
end

function HypeUI.isReady()
    return ready
end

local function flush()
    flushPending = false
    ready = true

    dispatch('theme:set', CurrentTheme)
    dispatch('locale:set', loadUiLocale())

    local pending = queue
    queue = {}

    for i = 1, #pending do
        if pending[i].action ~= 'theme:set' then
            dispatch(pending[i].action, pending[i].payload)
        end
    end
end

function HypeUI.themeLoaded()
    themeKnown = true
    if flushPending then flush() end
end

RegisterNUICallback('ui:ready', function(_, cb)
    local reload = ready

    ready = false

    if reload then
        resetAll()
        queue = {}
    end

    if themeKnown then
        flush()
    else
        flushPending = true
    end

    cb({})
end)

AddEventHandler('onResourceStop', function(resource)
    if resource == GetCurrentResourceName() then
        modals = {}
        HypeUI.releaseAll()
    end
end)
