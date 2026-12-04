local function notify(data)
    if not HypeUI.enabled('notify') then return end
    if type(data) ~= 'table' then return end

    HypeUI.send('notify', data)
end

exports('notify', notify)

RegisterNetEvent('hype-ui:notify', notify)
