local state = require 'client.state'
local suite = require 'client.suite'
local input = {}
local controller = GetConvarInt('ox_target:controller', 1) == 1 and GetConvarInt('ox:controller', 1) == 1
local activation = GetConvarInt('ox_target:controllerButton', 187)
local holdTime = math.max(0, GetConvarInt('ox_target:controllerHoldMs', 300))
local toggle = GetConvarInt('ox_target:controllerToggle', 1) == 1
local quick
local keyboard = IsUsingKeyboard or IsInputDisabled
local playerInput, activationHeld, repeatKey, repeatAt
local padEnabled
local blocked = { 14, 15, 16, 17, 24, 25, 27, 37, 140, 141, 142, 172, 173, 187, 188, 200, 201, 202, 241, 242 }
local padBlocked = { 19, 20, 21, 46, 47, 48, 51, 52, 54, 58, 68, 69, 70, 74, 80, 85, 91, 92, 174, 175, 189, 190 }
local pressed = IsDisabledControlJustPressed

local function saved(key)
    if GetExternalKvpString then
        local ok, value = pcall(GetExternalKvpString, 'ox_lib', key)
        if ok and value then return value end
    end
end

local function preference(key, convar, default)
    return saved(key) or GetConvar(convar, default)
end

-- Match ox_lib's player setting and server fallback order without polling KVPs every frame.
local function controllerSymbols()
    if not controller then return 'off' end
    local value = saved('controller_symbols')
    if value == 'xbox' or value == 'playstation' or value == 'off' then return value end
    value = GetConvar('ox:controllerSymbols', GetConvar('ox_target:controllerSymbols', 'xbox'))
    if value == 'playstation' or value == 'off' then return value end
    return 'xbox'
end

local function enabled(key, convar, default)
    local value = preference(key, convar, default)
    return value == '1' or value == 'true'
end

local hintModes = { auto = true, mouse = true, keyboard = true, both = true, controller = true, off = true }

local function flag(key, fallback)
    local value = saved(key)
    if value == '0' or value == 'false' then return false end
    if value == '1' or value == 'true' then return true end
    return fallback
end

function input.open(fromPad, mouseButton)
    local symbols = controllerSymbols()
    local hints = saved('control_hints')
    if not hintModes[hints] then hints = 'auto' end
    -- A server can explicitly forbid quick activation; unset still defaults to off.
    local policy = GetConvarInt('ox_target:quickInteract', -1)
    quick = policy ~= 0 and flag('target_quick', policy == 1)
    local stability = GetConvarInt('ox_target:stabilization', 100)
    padEnabled = symbols ~= 'off'
    playerInput = fromPad and 'pad' or 'mouse'
    repeatKey = nil
    SendNUIMessage({
        event = 'settings',
        theme = suite.refresh(),
        device = playerInput,
        title = locale('interactions'),
        moveLabel = locale('move_action'),
        selectLabel = locale('select_action'),
        backLabel = locale('go_back'),
        closeLabel = locale('close_action'),
        symbols = symbols,
        controlHints = hints,
        compactHints = flag('target_compact', true),
        mouseButton = mouseButton == 25 and 'right' or 'left',
        scale = tonumber(preference('ui_scale', 'ox:uiScale', '1')) or 1,
        sounds = enabled('ui_sounds', 'ox:uiSounds', '1'),
        volume = tonumber(preference('ui_sound_volume', 'ox:uiSoundVolume', '0.25')) or 0.25,
        reduced = enabled('reduced_motion', 'ox:reducedMotion', '0'),
        stabilization = flag('target_stabilize', true) and stability or 0,
    })
end

local function send(action, device, held)
    if device then playerInput = device end
    SendNUIMessage({ event = 'navigate', action = action, device = playerInput, held = held })
end

local function releaseDirection()
    if not repeatKey then return end
    SendNUIMessage({ event = 'release' })
    repeatKey = nil
end

local function padDown()
    return IsControlPressed(0, activation) or IsDisabledControlPressed(0, activation)
end

function input.listen(start)
    if not controller then return end
    CreateThread(function()
        local since
        while true do
            if state.isActive() then
                since = nil
                if not padDown() then activationHeld = false end
            elseif not padDown() then
                since, activationHeld = nil, false
            elseif keyboard(0) or IsPauseMenuActive() or IsNuiFocused() or state.isDisabled()
                or (not since and not activationHeld and controllerSymbols() == 'off') then
                since, activationHeld = nil, true
            elseif not activationHeld then
                local now = GetGameTimer()
                since = since or now
                if activation == 187 then
                    DisableControlAction(0, 19, true)
                    DisableControlAction(0, 20, true)
                end
                if now - since >= holdTime then
                    since = nil
                    activationHeld = true
                    CreateThread(function() start(true) end)
                end
            end
            Wait((since or state.isActive()) and 0 or 20)
        end
    end)
end

-- Only own the cursor for mouse picking. Pad and keyboard navigation leave camera aiming available.
function input.frame(hasTarget, mouseButton, fromPad, changingMenu)
    local pad = not keyboard(0)
    local focused = state.isNuiFocused()
    if IsPauseMenuActive() or (not focused and IsNuiFocused()) or (fromPad and not toggle and not padDown()) then
        state.setActive(false)
        return
    end

    DisablePlayerFiring(cache.playerId, true)
    for i = 1, #blocked do DisableControlAction(0, blocked[i], true) end
    if pad and not padEnabled then return releaseDirection() end
    if pad then
        for i = 1, #padBlocked do DisableControlAction(0, padBlocked[i], true) end
        DisableControlAction(0, activation, true)
        if playerInput ~= 'pad' then send('device', 'pad') end
    elseif playerInput == 'pad' then
        send('device', 'mouse')
    end

    if repeatKey and (focused or not hasTarget or not IsDisabledControlPressed(0, repeatKey)) then
        releaseDirection()
    end

    if focused then
        DisableControlAction(0, 1, true)
        DisableControlAction(0, 2, true)
        if pad or (not hasTarget and not changingMenu) or pressed(0, 25) then state.setNuiFocus(false) end
        if not pad then return end
    end

    if pressed(0, 202) or pressed(0, 200) then
        send('back', pad and 'pad' or 'keyboard')
        return
    end
    if not hasTarget then
        if playerInput == 'wheel' then playerInput = 'mouse' end
        return
    end

    if not pad and pressed(0, mouseButton) then
        if playerInput == 'wheel' then
            send('select', 'wheel')
        elseif quick then
            send('quick', 'mouse')
        else
            state.setNuiFocus(true, true)
        end
        return
    end
    if pressed(0, 201) then
        send('select', pad and 'pad' or 'keyboard')
        return
    end
    if not pad and (pressed(0, 241) or pressed(0, 242)) then
        send(pressed(0, 241) and 'up' or 'down', 'wheel')
        return
    end

    local now = GetGameTimer()
    for key = 187, pad and 190 or 188 do
        if IsDisabledControlPressed(0, key) and not (pad and key == activation and activationHeld) then
            if repeatKey ~= key or now >= repeatAt then
                if key ~= repeatKey then releaseDirection() end
                send((key == 188 or key == 189) and 'up' or 'down', pad and 'pad' or 'keyboard', true)
                repeatAt = now + (repeatKey == key and 110 or 340)
                repeatKey = key
            end
            return
        end
    end
    releaseDirection()
end

return input
