local pending = nil
local inputId = 0
local owner = nil

local function finish(result)
    if not pending then return end

    local p = pending
    pending, owner = nil, nil
    HypeUI.setModal('input', false)
    HypeUI.focus('input', false)
    p:resolve(result)
end

local function closeInput()
    if not pending then return end

    HypeUI.send('input:close')
    finish(nil)
end

local function str(v)
    return type(v) == 'string' and v or nil
end

local function num(v)
    return HypeUI.finite(v)
end

local function bool(v)
    if type(v) == 'boolean' then return v end
    return nil
end

local function pickDefault(v)
    local t = type(v)
    if t == 'number' then return HypeUI.finite(v) end
    if t == 'string' or t == 'boolean' then return v end
    if t ~= 'table' then return nil end

    local out = {}
    for i = 1, #v do
        local item = v[i]
        local it = type(item)
        if it == 'number' then
            local n = HypeUI.finite(item)
            if n then out[#out + 1] = n end
        elseif it == 'string' or it == 'boolean' then
            out[#out + 1] = item
        end
    end
    return out
end

local function pickRow(row)
    if type(row) == 'string' then return { type = 'input', label = row } end
    if type(row) ~= 'table' then return nil end

    local options
    if type(row.options) == 'table' then
        options = {}
        for i = 1, #row.options do
            local o = row.options[i]
            if type(o) == 'table' and (type(o.value) == 'string' or type(o.value) == 'number') then
                options[#options + 1] = { value = tostring(o.value), label = str(o.label) or tostring(o.value) }
            end
        end
    end

    return {
        type = str(row.type),
        label = str(row.label),
        description = str(row.description),
        placeholder = str(row.placeholder),
        icon = str(row.icon),
        default = pickDefault(row.default),
        required = bool(row.required),
        disabled = bool(row.disabled),
        password = bool(row.password),
        min = num(row.min),
        max = num(row.max),
        step = num(row.step),
        minLength = num(row.minLength),
        maxLength = num(row.maxLength),
        checked = bool(row.checked),
        format = str(row.format),
        returnString = bool(row.returnString),
        clearable = bool(row.clearable),
        searchable = bool(row.searchable),
        maxSelectedValues = num(row.maxSelectedValues),
        minDate = num(row.minDate),
        maxDate = num(row.maxDate),
        autosize = bool(row.autosize),
        options = options,
    }
end

local function pick(id, heading, subtitle, rows, opts)
    local out = {}
    if type(rows) == 'table' then
        for i = 1, #rows do
            out[#out + 1] = pickRow(rows[i]) or { type = 'input' }
        end
    end

    return {
        id = id,
        title = heading,
        subtitle = subtitle,
        rows = out,
        allowCancel = opts.allowCancel ~= false,
        size = str(opts.size),
    }
end

local function input(headingOrData, rows, options)
    if not HypeUI.enabled('input') then return nil end
    if HypeUI.modalOpen() or not HypeUI.requireReady() then return nil end

    local payload
    if type(headingOrData) == 'string' then
        if type(rows) ~= 'table' then return nil end
        payload = pick(0, headingOrData, nil, rows, type(options) == 'table' and options or {})
    elseif type(headingOrData) == 'table' then
        local d = headingOrData
        payload = pick(
            0,
            str(d.heading) or str(d.title) or '',
            str(d.subtitle),
            d.rows or d.options,
            d
        )
    else
        return nil
    end

    local id = inputId + 1
    payload.id = id

    HypeUI.send('input:open', payload)

    inputId = id
    pending = promise.new()
    owner = GetInvokingResource()

    HypeUI.setModal('input', true)
    HypeUI.focus('input', true)

    return Citizen.Await(pending)
end

HypeUI.registerResetHook(closeInput)

RegisterNUICallback('input:result', function(data, cb)
    cb({})

    if type(data) ~= 'table' or data.id ~= inputId then return end

    finish(type(data.values) == 'table' and data.values or nil)
end)

exports('input', input)
exports('inputDialog', input)
exports('closeInput', closeInput)
exports('closeInputDialog', closeInput)

AddEventHandler('onResourceStop', function(resource)
    if resource == GetCurrentResourceName() or (owner and resource == owner) then
        closeInput()
    end
end)
