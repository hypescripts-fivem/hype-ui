local pending = nil
local alertId = 0
local owner = nil

local function finish(result)
    if not pending then return end

    local p = pending
    pending, owner = nil, nil
    HypeUI.setModal('alert', false)
    HypeUI.focus('alert', false)
    p:resolve(result)
end

local function closeAlert(reason)
    if not pending then return end

    HypeUI.send('alert:close')
    finish(reason)
end

local function str(v)
    return type(v) == 'string' and v or nil
end

local function pick(data, id)
    local labels = type(data.labels) == 'table' and data.labels or {}

    return {
        id = id,
        header = str(data.header) or str(data.title),
        content = str(data.content) or str(data.description),
        icon = str(data.icon),
        iconColor = str(data.iconColor),
        type = str(data.type),
        size = str(data.size),
        cancel = data.cancel == true,
        labels = { confirm = str(labels.confirm), cancel = str(labels.cancel) },
    }
end

local function alert(data, timeout)
    if not HypeUI.enabled('alert') then return nil end
    if type(data) ~= 'table' or HypeUI.modalOpen() or not HypeUI.requireReady() then return nil end

    local id = alertId + 1

    local payload = pick(data, id)
    HypeUI.send('alert:open', payload)

    alertId = id
    pending = promise.new()
    owner = GetInvokingResource()

    HypeUI.setModal('alert', true)
    HypeUI.focus('alert', true)

    if type(timeout) == 'number' and timeout > 0 then
        SetTimeout(timeout, function()
            if id == alertId and pending then closeAlert('cancel') end
        end)
    end

    return Citizen.Await(pending)
end

HypeUI.registerResetHook(function() closeAlert() end)
RegisterNUICallback('alert:result', function(data, cb)
    cb({})

    if type(data) ~= 'table' or data.id ~= alertId then return end

    local result = data.result
    finish(result == 'confirm' and 'confirm' or 'cancel')
end)

exports('alert', alert)
exports('alertDialog', alert)
exports('closeAlert', closeAlert)
exports('closeAlertDialog', closeAlert)

AddEventHandler('onResourceStop', function(resource)
    if resource == GetCurrentResourceName() or (owner and resource == owner) then
        closeAlert()
    end
end)
