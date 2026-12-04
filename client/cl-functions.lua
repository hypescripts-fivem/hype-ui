HypeUI = HypeUI or {}

function HypeUI.str(v, max)
    if type(v) ~= 'string' or (max and #v > max) then return nil end
    return v
end

function HypeUI.bool(v)
    if type(v) == 'boolean' then return v end
    return nil
end

function HypeUI.finite(v)
    if type(v) == 'number' and v == v and v ~= math.huge and v ~= -math.huge then return v end
    return nil
end

function HypeUI.scalar(v)
    local t = type(v)
    if t == 'string' then return v end
    if t == 'boolean' or HypeUI.finite(v) then return tostring(v) end
    return nil
end

function HypeUI.call(label, fn, ...)
    if not fn then return end

    local ok, err = pcall(fn, ...)
    if not ok then print(('^1[hype-ui] %s callback failed: %s^7'):format(label, tostring(err))) end
end
