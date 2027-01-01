--[[
    https://github.com/overextended/ox_lib

    This file is licensed under LGPL-3.0 or higher <https://www.gnu.org/licenses/lgpl-3.0.en.html>

    Copyright © 2025 Linden <https://github.com/thelindat>
]]

---@class TextUIOptions
---@field position? 'right-center' | 'left-center' | 'top-center' | 'bottom-center';
---@field icon? string | {[1]: IconProp, [2]: string};
---@field iconColor? string;
---@field style? string | table;
---@field alignIcon? 'top' | 'center';
---@field controllerKeys? false | table<string, number | string | false> Display hints only, e.g. { E = 38, G = 'RB', H = false }.

local settings = require 'resource.settings'
local keyboard = IsUsingKeyboard or IsInputDisabled
local controllerEnabled = cache.game == 'fivem' and GetConvarInt('ox:controller', 1) == 1
local isOpen = false
local currentText, currentKeys
local watching, device

local function keyName(key)
    return key:match('^%s*(.-)%s*$'):upper()
end

local function normalizeKeys(source)
    local keys = {}
    if type(source) == 'table' then
        for key, value in pairs(source) do
            if type(key) == 'string' then
                keys[keyName(key)] = (type(value) == 'number' or type(value) == 'string') and value or false
            end
        end
    end
    return keys
end

-- A keyboard label alone cannot distinguish E for pickup (38) from E for context (51).
local ok, config = pcall(json.decode, GetConvar('ox:textUIControllerKeys', '{}'))
local defaults = normalizeKeys(ok and config)

local function promptKeys(text, overrides)
    if not controllerEnabled or overrides == false or (not overrides and not next(defaults)) then return end

    local custom = overrides and normalizeKeys(overrides)
    local keys = {}
    for line in (text:gsub('%s+$', '') .. '\n'):gmatch('([^\n]*)\n') do
        local key = line:match('^%s*%[([^%]]+)%]%s+%S')
        if not key or #key > 12 then return end -- Leave arbitrary Markdown alone.
        key = keyName(key)
        local value = custom and custom[key]
        if value == nil then value = defaults[key] end
        if value then keys[key] = value end
    end
    if next(keys) then return keys end
end

-- Never bind, consume or synthesize an input. Focused menus track their own device.
local function syncDevice()
    if settings.controller_symbols == 'off' or IsNuiFocused() or IsPauseMenuActive() then
        device = nil
        return
    end
    local current = keyboard(0) and 'keyboard' or 'pad'
    if current == device then return end
    device = current
    SendNUIMessage({ action = 'controllerInput', data = { action = current } })
end

-- An unfocused prompt receives no DOM key events. Observe only keys named by its
-- [key] lines, without binding controls or moving NUI focus away from gameplay.
local rawDown = cache.game == 'fivem' and IsRawKeyDown
local special = {
    BACKSPACE = 8, TAB = 9, ENTER = 13, SHIFT = 16, CTRL = 17, CONTROL = 17, ALT = 18,
    ESC = 27, ESCAPE = 27, SPACE = 32, PAGEUP = 33, PAGEDOWN = 34, END = 35, HOME = 36,
    ARROWLEFT = 37, ARROWUP = 38, ARROWRIGHT = 39, ARROWDOWN = 40, INSERT = 45, DELETE = 46,
}
local watched

local function promptKeyboard(text)
    if not rawDown then return end
    local keys = {}
    for line in (text:gsub('%s+$', '') .. '\n'):gmatch('([^\n]*)\n') do
        local label = line:match('^%s*%[([^%]]+)%]%s+%S')
        if not label or #label > 12 then return end
        label = keyName(label)
        local code = special[label] or (label:match('^[A-Z0-9]$') and label:byte())
        local fn = tonumber(label:match('^F(%d+)$'))
        if fn and fn >= 1 and fn <= 24 then code = 111 + fn end
        if code then keys[label] = { code = code, down = false } end
    end
    if next(keys) then return keys end
end

local function syncKeys()
    local available = not IsNuiFocused() and not IsPauseMenuActive() and keyboard(0)
    local changed = false
    for _, key in pairs(watched) do
        local down = available and rawDown(key.code)
        if down ~= key.down then
            key.down = down
            changed = true
        end
    end
    if not changed then return end
    local held = {}
    for label, key in pairs(watched) do
        if key.down then held[#held + 1] = label end
    end
    SendNUIMessage({ action = 'textUiKeys', data = held })
end

local function watchDevice()
    if currentKeys then syncDevice() else device = nil end
    if watching then return end
    watching = true
    CreateThread(function()
        while currentKeys or watched do
            Wait(watched and 25 or 100)
            if watched then syncKeys() end
            if currentKeys then syncDevice() end
        end
        watching = false
    end)
end

---@param text string
---@param options? TextUIOptions
function lib.showTextUI(text, options)
    local keys = promptKeys(text, options and options.controllerKeys)
    if currentText == text and (keys == currentKeys or (keys and currentKeys and lib.table.matches(keys, currentKeys))) then return end

    local payload = options and table.clone(options) or {}
    payload.text, payload.controllerKeys = text, keys
    currentText, currentKeys = text, keys
    watched = promptKeyboard(text)
    if keys or watched then watchDevice() else device = nil end

    SendNUIMessage({
        action = 'textUi',
        data = payload
    })

    isOpen = true
end

function lib.hideTextUI()
    SendNUIMessage({
        action = 'textUiHide'
    })

    isOpen = false
    currentText, currentKeys, device, watched = nil, nil, nil, nil
end

---@return boolean, string | nil
function lib.isTextUIOpen()
    return isOpen, currentText
end
