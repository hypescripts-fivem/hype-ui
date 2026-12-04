local GAMES = {
    circleProgress = true, keyCircle = true, keySpam = true, numberSlide = true,
    pathFind = true, lightsOut = true, untangle = true, wordWiz = true,
}

local NEEDS_MOUSE = { pathFind = true, lightsOut = true, untangle = true }

local MAX_LIST = 200
local MAX_ROUNDS = 20

local active = nil
local gameId = 0

local function finish(success)
    if not active then return end

    local a = active
    active = nil
    HypeUI.setModal('minigame', false)
    HypeUI.focus('minigame', false)
    a.promise:resolve(success == true)
end

local function cancelMinigame()
    if not active then return end

    HypeUI.send('minigame:close')
    finish(false)
end

local function minigameActive()
    return active ~= nil
end

local str = HypeUI.str

local function strList(list)
    if type(list) ~= 'table' then return nil end

    local out = {}
    for i = 1, math.min(#list, MAX_LIST) do
        local v = str(list[i], 32)
        if v then out[#out + 1] = v end
    end

    return out
end

local function pickDifficulty(d)
    if type(d) == 'string' then return str(d, 32) end
    if type(d) ~= 'table' then return nil end

    local out = {}
    for k, v in pairs(d) do
        if type(k) == 'string' then
            if HypeUI.finite(v) then
                out[k] = v
            elseif k == 'keys' or k == 'words' then
                out[k] = strList(v)
            else
                out[k] = str(v, 32)
            end
        end
    end

    return out
end

local function pick(game, data, id)
    local difficulty = data.difficulty

    if type(difficulty) == 'table' and difficulty[1] ~= nil then
        local list = {}
        for i = 1, math.min(#difficulty, MAX_ROUNDS) do
            list[i] = pickDifficulty(difficulty[i]) or 'medium'
        end
        difficulty = list
    else
        difficulty = pickDifficulty(difficulty)
    end

    return {
        id = id,
        game = game,
        difficulty = difficulty,
        rounds = HypeUI.finite(data.rounds),
        title = str(data.title, 200),
        description = str(data.description, 200),
        keys = strList(data.keys or data.inputs),
        words = strList(data.words or (game == 'wordWiz' and not (type(data.difficulty) == 'table' and data.difficulty.words) and Config.WordWizWords or nil)),
        key = str(data.key, 8),
    }
end

local function args(a, b)
    if type(a) == 'number' then return { rounds = a, difficulty = b } end
    if type(a) == 'string' then return { difficulty = a } end
    if type(a) == 'table' then return a end
    return {}
end

local function run(game, data)
    if not HypeUI.enabled('minigames') then return false end
    if not GAMES[game] or active or HypeUI.modalOpen() or HypeUI.settingsOpen() or not HypeUI.requireReady() then return false end

    local id = gameId + 1

    local payload = pick(game, data, id)

    HypeUI.closeOtherMenus('minigame')
    HypeUI.send('minigame:open', payload)

    gameId = id
    active = { id = id, promise = promise.new(), owner = GetInvokingResource() }

    HypeUI.setModal('minigame', true)
    HypeUI.focus('minigame', true, false, NEEDS_MOUSE[game] == true)

    return Citizen.Await(active.promise)
end

local function export(game)
    exports(game, function(a, b) return run(game, args(a, b)) end)
end

for game in pairs(GAMES) do export(game) end

exports('skillCheck', function(difficulty, inputs)
    local list = type(difficulty) == 'table' and difficulty[1] ~= nil
    return run('circleProgress', { difficulty = difficulty or 'medium', keys = inputs, rounds = not list and 1 or nil })
end)

exports('cancelMinigame', cancelMinigame)
exports('cancelSkillCheck', cancelMinigame)
exports('minigameActive', minigameActive)
exports('skillCheckActive', minigameActive)

if not Config.Components.minigames then return end

HypeUI.registerResetHook(function()
    if active then finish(false) end
end)

RegisterNUICallback('minigame:result', function(data, cb)
    cb({})

    if type(data) ~= 'table' or not active or data.id ~= active.id then return end

    finish(data.success == true)
end)

AddEventHandler('onResourceStop', function(resource)
    if resource == GetCurrentResourceName() or (active and active.owner and resource == active.owner) then
        cancelMinigame()
    end
end)
