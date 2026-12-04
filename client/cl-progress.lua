local active = false
local cancelEnabled = false
local cancelled = false
local propsSent = false
local oldBusy = nil
local animState = nil

local controls = {
    LOOK_LR = 1, LOOK_UD = 2, SPRINT = 21, AIM = 25, MOVE_LR = 30, MOVE_UD = 31, DUCK = 36,
    VEH_LEFT = 63, VEH_RIGHT = 64, VEH_ACCEL = 71, VEH_BRAKE = 72, VEH_EXIT = 75, VEH_MOUSE = 106,
}

local function startAnim(ped, anim)
    if type(anim) ~= 'table' then return end

    if anim.dict then
        lib.requestAnimDict(anim.dict)
        TaskPlayAnim(ped, anim.dict, anim.clip, anim.blendIn or 3.0, anim.blendOut or 1.0, anim.duration or -1,
            anim.flag or 49, anim.playbackRate or 0, anim.lockX, anim.lockY, anim.lockZ)
        RemoveAnimDict(anim.dict)
        animState = { dict = anim.dict, clip = anim.clip }
    elseif anim.scenario then
        TaskStartScenarioInPlace(ped, anim.scenario, 0, anim.playEnter == nil or anim.playEnter)
        animState = {}
    end
end

local function stopAnim(ped)
    if not animState then return end

    if animState.dict then
        StopAnimTask(ped, animState.dict, animState.clip, 1.0)
    else
        ClearPedTasks(ped)
    end
    animState = nil
end

local function applyDisabled(disable)
    if disable.mouse then
        DisableControlAction(0, controls.LOOK_LR, true)
        DisableControlAction(0, controls.LOOK_UD, true)
        DisableControlAction(0, controls.VEH_MOUSE, true)
    end

    if disable.move then
        DisableControlAction(0, controls.SPRINT, true)
        DisableControlAction(0, controls.MOVE_LR, true)
        DisableControlAction(0, controls.MOVE_UD, true)
        DisableControlAction(0, controls.DUCK, true)
    elseif disable.sprint then
        DisableControlAction(0, controls.SPRINT, true)
    end

    if disable.car then
        DisableControlAction(0, controls.VEH_LEFT, true)
        DisableControlAction(0, controls.VEH_RIGHT, true)
        DisableControlAction(0, controls.VEH_ACCEL, true)
        DisableControlAction(0, controls.VEH_BRAKE, true)
        DisableControlAction(0, controls.VEH_EXIT, true)
    end

    if disable.combat then
        DisableControlAction(0, controls.AIM, true)
        DisablePlayerFiring(cache.playerId, true)
    end
end

local function interrupted(data, ped)
    if not data.useWhileDead and IsEntityDead(ped) then return true end
    if not data.allowRagdoll and IsPedRagdoll(ped) then return true end
    if not data.allowCuffed and IsPedCuffed(ped) then return true end
    if not data.allowFalling and IsPedFalling(ped) then return true end
    if not data.allowSwimming and IsPedSwimming(ped) then return true end
    return false
end

local function cleanup()
    local ped = cache.ped or PlayerPedId()
    stopAnim(ped)

    if propsSent then
        TriggerServerEvent('ox_lib:progressProps', nil)
        propsSent = false
    end

    if oldBusy ~= nil then
        LocalPlayer.state.invBusy = oldBusy
        oldBusy = nil
    end

    active = false
    cancelled = false
    cancelEnabled = false
end

local function run(data)
    if not HypeUI.enabled('progress') then return false end
    if type(data) ~= 'table' then return false end
    if active then return false end

    local duration = tonumber(data.duration)
    if not duration or duration <= 0 then return false end

    local ped = cache.ped
    if interrupted(data, ped) then return false end

    active, cancelled = true, false
    oldBusy = LocalPlayer.state.invBusy or false
    LocalPlayer.state.invBusy = true

    local ok, result = pcall(function()
        if type(data.prop) == 'table' and next(data.prop) then
            TriggerServerEvent('ox_lib:progressProps', data.prop)
            propsSent = true
        end

        startAnim(ped, data.anim)

        local canCancel = data.canCancel ~= false
        cancelEnabled = canCancel
        local disable = type(data.disable) == 'table' and data.disable or nil

        HypeUI.send('progress:start', {
            id = ('progress-%d'):format(GetGameTimer()),
            label = data.label,
            description = data.description,
            icon = data.icon,
            style = data.style,
            position = data.position,
            duration = duration,
            canCancel = canCancel,
        })

        local startTime = GetGameTimer()

        while GetGameTimer() - startTime < duration do
            ped = cache.ped

            if disable then applyDisabled(disable) end

            if not active or cancelled or interrupted(data, ped) then
                return false
            end

            Wait(0)
        end

        return true
    end)

    local wasStopped = not active
    if wasStopped then return false end

    local hadAnim = animState ~= nil
    cleanup()
    HypeUI.send('progress:stop')
    if hadAnim then Wait(0) end

    if not ok then
        print(('^1[hype-ui] progress failed: %s^7'):format(result))
        return false
    end

    return result
end

exports('progressBar', run)
exports('progressCircle', run)

exports('cancelProgress', function()
    if active then cancelled = true end
end)

exports('progressActive', function()
    return active
end)

RegisterCommand('hypeui_cancelprogress', function()
    if active and cancelEnabled then cancelled = true end
end, false)

RegisterKeyMapping('hypeui_cancelprogress', locale('cancel_progress'), 'keyboard', 'X')

AddEventHandler('onResourceStop', function(resource)
    if resource ~= GetCurrentResourceName() or not active then return end

    cleanup()
    HypeUI.send('progress:stop')
end)
