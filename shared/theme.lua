HypeTheme = {}

HypeTheme.playerThemes = Config.PlayerThemes == true

HypeTheme.defaults = {
    accent = '#5677fc',
    radius = 'md',
    radiusCustom = 50,
    scale = 100,
    mode = 'dark',
    opacity = 100,
    sound = true,
    notify = { style = 'ox', position = nil, duration = 3000 },
    progress = { style = 'line', position = 'bottom-center' },
    textui = { position = 'center-right' },
    radial = { style = 'ring' },
    alert = { style = 'minimal' },
    context = { style = 'panel' },
    palette = nil,
    status = nil,
}

local PALETTE_KEYS = { 'base', 'surface', 'muted', 'mutedHover', 'border', 'text', 'textMuted', 'textFaint' }
local STATUS_KEYS = { 'success', 'warning', 'danger', 'info' }

local function set(list)
    local out = {}
    for i = 1, #list do out[list[i]] = true end
    return out
end

local RADII = set({ 'none', 'sm', 'md', 'lg', 'custom' })
local NOTIFY_STYLES = set({ 'ox', 'island', 'ribbon', 'ring' })
local PROGRESS_STYLES = set({ 'island', 'segments', 'line' })
local RADIAL_STYLES = set({ 'ring', 'disc', 'wheel' })
local DIALOG_STYLES = set({ 'panel', 'minimal' })
local POSITIONS = set({
    'top-left', 'top-center', 'top-right', 'center-left', 'center-right',
    'bottom-left', 'bottom-center', 'bottom-right',
})

local function pick(value, allowed, fallback)
    if type(value) == 'string' and allowed[value] then return value end
    return fallback
end

local function clamp(value, min, max, fallback)
    if type(value) ~= 'number' or value ~= value then value = fallback end
    value = math.floor(value + 0.5)
    return math.min(max, math.max(min, value))
end

local function hex(value)
    return type(value) == 'string' and value:match('^#%x%x%x%x%x%x$') ~= nil
end

local function colors(value, keys)
    if type(value) ~= 'table' then return nil end

    local out = {}
    for i = 1, #keys do
        local key = keys[i]
        if not hex(value[key]) then return nil end
        out[key] = value[key]
    end

    return out
end

local function tbl(value)
    return type(value) == 'table' and value or {}
end

function HypeTheme.sanitize(t)
    local d = HypeTheme.defaults
    t = tbl(t)
    local notify, progress, textui, radial = tbl(t.notify), tbl(t.progress), tbl(t.textui), tbl(t.radial)
    local alert, context = tbl(t.alert), tbl(t.context)

    local accent = d.accent
    if hex(t.accent) then accent = t.accent end

    local soundValue = d.sound
    if type(t.sound) == 'boolean' then soundValue = t.sound end

    return {
        accent = accent,
        radius = pick(t.radius, RADII, d.radius),
        radiusCustom = clamp(t.radiusCustom, 0, 100, d.radiusCustom),
        scale = clamp(t.scale, 50, 150, d.scale),
        mode = t.mode == 'light' and 'light' or 'dark',
        opacity = clamp(t.opacity, 50, 100, d.opacity),
        sound = soundValue,
        notify = {
            style = pick(notify.style, NOTIFY_STYLES, d.notify.style),
            position = pick(notify.position, POSITIONS, nil),
            duration = clamp(notify.duration, 1000, 30000, d.notify.duration),
        },
        progress = {
            style = pick(progress.style, PROGRESS_STYLES, d.progress.style),
            position = pick(progress.position, POSITIONS, d.progress.position),
        },
        textui = { position = pick(textui.position, POSITIONS, d.textui.position) },
        radial = { style = pick(radial.style, RADIAL_STYLES, d.radial.style) },
        alert = { style = pick(alert.style, DIALOG_STYLES, d.alert.style) },
        context = { style = pick(context.style, DIALOG_STYLES, d.context.style) },
        palette = colors(t.palette, PALETTE_KEYS),
        status = colors(t.status, STATUS_KEYS),
    }
end

function HypeTheme.effective(serverTheme, personalTheme, enabled)
    if enabled and type(personalTheme) == 'table' then
        return HypeTheme.sanitize(personalTheme)
    end

    return HypeTheme.sanitize(serverTheme)
end
