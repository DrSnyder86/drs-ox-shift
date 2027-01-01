-- The native pad owns game controls. NUI receives navigation, never synthesized keys.
local settings = require 'resource.settings'
local controller = {}
local keyboard = IsUsingKeyboard or IsInputDisabled
local down = IsDisabledControlPressed
local pressed = IsDisabledControlJustPressed
local session
local buttons = { [201] = 'select', [202] = 'back', [205] = 'prev', [206] = 'next' }
local arrows = { [187] = 'down', [188] = 'up', [189] = 'left', [190] = 'right' }

local function enabled()
    return cache.game == 'fivem' and settings.controller_symbols ~= 'off'
end

local function send(action, x, y)
    SendNUIMessage({ action = 'controllerInput', data = { action = action, x = x, y = y } })
end

-- ox_target can be active without owning NUI focus. Only consult it on a potential conflict.
local function targeting()
    if GetResourceState('ox_target') ~= 'started' then return false end
    local ok, active = pcall(function() return exports.ox_target:isActive() end)
    return ok and active
end

-- A menu opened by an ox_target or another menu press must not consume that same press.
local function released()
    for button in pairs(buttons) do
        if down(0, button) then return false end
    end
    for button in pairs(arrows) do
        if down(0, button) then return false end
    end
    return true
end

local function navigate(state)
    if not state.ready then
        state.ready = released()
        return
    end

    if state.kind == 'radial' then
        local x, y = GetDisabledControlNormal(0, 30), GetDisabledControlNormal(0, 31)
        if x * x + y * y < 0.42 ^ 2 then x, y = 0, 0 end
        if math.abs(x - state.x) >= 0.025 or math.abs(y - state.y) >= 0.025 then
            state.x, state.y = x, y
            send('stick', x, y)
        end
    end

    for button, action in pairs(buttons) do
        if pressed(0, button) then
            send(action)
            return
        end
    end

    -- A held direction must not submit another attempt as the next stage opens.
    if state.kind == 'skill' then
        for button = 187, 190 do
            if pressed(0, button) then
                send(arrows[button])
                return
            end
        end
        return
    end

    for button = 187, 190 do
        if down(0, button) then
            local now = GetGameTimer()
            if state.held ~= button or now >= state.repeatAt then
                send(arrows[button])
                state.repeatAt = now + (state.held == button and 110 or 340)
                state.held = button
            end
            return
        end
    end
    state.held = nil
end

-- Preserve normal list movement. Suppress controls that share the D-pad, A/B and bumpers.
local mapped = {
    14, 15, 19, 20, 21, 27, 37, 38, 44, 45, 46, 47, 48, 51, 52, 54, 55, 58,
    68, 69, 70, 73, 74, 76, 80, 85, 91, 92, 140, 141, 142, 172, 173, 174, 175,
    187, 188, 189, 190, 201, 202, 205, 206, 261, 262, 263, 264,
}

local function frame(state)
    if not IsNuiFocused() or not IsNuiFocusKeepingInput() or IsPauseMenuActive() then
        state.held, state.ready, state.desktopSince = nil, false, nil
        return
    end

    if not state.allowInput then
        DisableAllControlActions(0)
        DisablePlayerFiring(cache.playerId, true)
    end

    local pad = not keyboard(0)
    -- Ignore brief device changes during focus handoff. Never delay hiding the
    -- cursor or let a desktop key through to pad navigation while deciding.
    if state.pad and not pad and not state.disableCursor then
        local now = GetGameTimer()
        state.desktopSince = state.desktopSince or now
        if now - state.desktopSince < 50 then return end
    end
    state.desktopSince = nil

    if pad ~= state.pad then
        state.pad, state.held = pad, nil
        if not state.disableCursor then
            SetNuiFocus(true, not pad)
            SetNuiFocusKeepInput(true)
        end
        send(pad and 'pad' or 'keyboard')
    end

    if not pad then
        state.ready = true
        return
    end

    if state.allowInput then
        DisablePlayerFiring(cache.playerId, true)
        for i = 1, #mapped do DisableControlAction(0, mapped[i], true) end
        if state.kind == 'radial' then
            DisableControlAction(0, 30, true)
            DisableControlAction(0, 31, true)
            DisableControlAction(0, 59, true)
            DisableControlAction(0, 60, true)
        end
    end
    navigate(state)
end

function controller.focus(kind, allowInput, disableCursor)
    session = nil
    if not kind or not enabled() then return false end

    local pad = not keyboard(0)
    local state = {
        kind = kind, allowInput = allowInput, disableCursor = disableCursor,
        pad = pad, x = 0, y = 0,
    }
    session = state
    SetNuiFocus(true, not disableCursor and not pad)
    -- Keep native control sampling alive even on modal menus. The frame loop blocks gameplay.
    SetNuiFocusKeepInput(true)
    send(pad and 'pad' or 'keyboard')
    CreateThread(function()
        while session == state do
            frame(state)
            Wait(0)
        end
    end)
    return true
end

-- Progress never takes focus. Only reserve B while a cancellable job is in the foreground.
function controller.progress(state)
    if not enabled() or IsNuiFocused() or IsPauseMenuActive() then
        state.ready, state.pad = false, nil
        return false
    end
    local pad = not keyboard(0)
    if pad ~= state.pad then
        state.pad = pad
        send(pad and 'pad' or 'keyboard')
    end
    if not pad then
        state.ready = true
        return false
    end

    DisableControlAction(0, 45, true)
    DisableControlAction(0, 80, true)
    DisableControlAction(0, 140, true)
    DisableControlAction(0, 263, true)
    DisableControlAction(0, 202, true)
    if not down(0, 202) then state.ready = true end
    if state.ready and pressed(0, 202) then return not targeting() end
    return false
end

function controller.listenRadial(available, open)
    if cache.game ~= 'fivem' or GetConvarInt('ox:controller', 1) ~= 1 then return end
    local button = GetConvarInt('ox:radialControllerButton', 190)
    local hold = math.max(0, GetConvarInt('ox:radialControllerHoldMs', 350))
    if button < 0 or button > 360 then return end

    CreateThread(function()
        local since, held
        while true do
            if not (IsControlPressed(0, button) or down(0, button)) then
                since, held = nil, false
            elseif not held then
                if not enabled() or not available() or keyboard(0) or IsNuiFocused() or IsPauseMenuActive()
                    or (not since and targeting()) then
                    since, held = nil, true
                else
                    local now = GetGameTimer()
                    since = since or now
                    if now - since >= hold then
                        since, held = nil, true
                        if not targeting() then CreateThread(open) end
                    end
                end
            end
            Wait(since and 0 or 20)
        end
    end)
end

return controller
