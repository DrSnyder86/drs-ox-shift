-- Some users have locale set from ox_lib v2
if GetResourceKvpInt('reset_locale') ~= 1 then
    DeleteResourceKvp('locale')
    SetResourceKvpInt('reset_locale', 1)
end

---@generic T
---@param fn fun(key): unknown
---@param key string
---@param default? T
---@return T
local function safeGetKvp(fn, key, default)
    local ok, result = pcall(fn, key)

    if not ok then
        DeleteResourceKvp(key)
        return default
    end

    return result or default
end

local function normalizeNumber(value, minimum, maximum, default)
    value = tonumber(value) or default
    value = math.min(maximum, math.max(minimum, value))

    return math.floor(value * 100 + 0.5) / 100
end

local function getNumberSetting(key, default, minimum, maximum)
    local storedValue = safeGetKvp(GetResourceKvpString, key)

    if storedValue == nil then return default end

    local value = tonumber(storedValue)

    if value == nil then
        DeleteResourceKvp(key)
        return default
    end

    return normalizeNumber(value, minimum, maximum, default)
end

local function getBooleanSetting(key, default)
    local storedValue = safeGetKvp(GetResourceKvpString, key)

    if storedValue == nil then return default end
    if storedValue == '1' or storedValue == 'true' then return true end
    if storedValue == '0' or storedValue == 'false' then return false end

    DeleteResourceKvp(key)
    return default
end

local defaultUiScale = normalizeNumber(GetConvar('ox:uiScale', '1.0'), 0.75, 1.25, 1.0)
local defaultUiSoundVolume = normalizeNumber(GetConvar('ox:uiSoundVolume', '0.25'), 0.0, 1.0, 0.25)

local function validRadialPosition(value)
    return value == 'left' or value == 'center' or value == 'right'
end

local radialPosition = safeGetKvp(GetResourceKvpString, 'radial_position')

-- Only compiled themes can reach the NUI, even when a preference or convar is stale.
-- Read replicated server policy on resource start; a lock never erases a saved choice.
local themeNames = { 'modern', 'classic', 'redline', 'ironclad', 'heritage', 'dispatch', 'workhorse', 'nexus' }
local themeLabels, allowed, options = {}, {}, {}
for _, name in ipairs(themeNames) do
    themeLabels[name] = name:sub(1, 1):upper() .. name:sub(2)
end

local function themeId(value)
    return value:lower():match('^%s*(.-)%s*$')
end

local function addTheme(name)
    if not themeLabels[name] or allowed[name] then return end
    allowed[name] = true
    options[#options + 1] = { value = name, label = themeLabels[name] }
end

local defaultTheme = themeId(GetConvar('ox:defaultTheme', 'modern'))
for name in GetConvar('ox:availableThemes', table.concat(themeNames, ',')):gmatch('[^,]+') do
    addTheme(themeId(name))
end
if #options == 0 then addTheme(themeLabels[defaultTheme] and defaultTheme or 'modern') end
if not allowed[defaultTheme] then defaultTheme = options[1].value end

local canChoose = #options > 1 and GetConvarInt('ox:allowThemeSelection', 1) == 1
local syncTarget = GetConvarInt('ox:syncTargetTheme', 1) == 1
local lockSkillChecks = GetConvarInt('ox:lockSkillChecks', 0) == 1
local savedTheme = canChoose and safeGetKvp(GetResourceKvpString, 'suite_theme')
local requestedTheme = allowed[savedTheme] and savedTheme or defaultTheme

local controllerEnabled = cache.game == 'fivem' and GetConvarInt('ox:controller', 1) == 1
local controllerChoices = { xbox = true, playstation = true, off = true }
local function getControllerSymbols()
    if not controllerEnabled then return 'off' end

    local saved = safeGetKvp(GetResourceKvpString, 'controller_symbols')
    if controllerChoices[saved] then return saved end

    local default = GetConvar('ox:controllerSymbols', GetConvar('ox_target:controllerSymbols', 'xbox'))
    return controllerChoices[default] and default or 'xbox'
end

local hintChoices = { auto = true, mouse = true, keyboard = true, both = true, controller = controllerEnabled, off = true }
local savedHints = safeGetKvp(GetResourceKvpString, 'control_hints')
local settings = {
    theme = requestedTheme,
    control_hints = hintChoices[savedHints] and savedHints or 'auto',
    controller_symbols = getControllerSymbols(),
    radial_position = validRadialPosition(radialPosition) and radialPosition or 'right',
    default_locale = GetConvar('ox:locale', 'en'),
    notification_position = safeGetKvp(GetResourceKvpString, 'notification_position', 'top-right'),
    notification_audio = safeGetKvp(GetResourceKvpInt, 'notification_audio') == 1,
    ui_scale = getNumberSetting('ui_scale', defaultUiScale, 0.75, 1.25),
    ui_sounds = getBooleanSetting('ui_sounds', GetConvarInt('ox:uiSounds', 1) == 1),
    ui_sound_volume = getNumberSetting('ui_sound_volume', defaultUiSoundVolume, 0.0, 1.0),
    reduced_motion = getBooleanSetting('reduced_motion', GetConvarInt('ox:reducedMotion', 0) == 1),
}

local userLocales = GetConvarInt('ox:userLocales', 1) == 1

settings.locale = userLocales and safeGetKvp(GetResourceKvpString, 'locale') or settings.default_locale

RegisterNUICallback('suiteTheme', function(_, cb)
    cb({ theme = allowed[settings.theme] and settings.theme or false, lockSkillChecks = lockSkillChecks })
end)

-- ox_target asks on start/restart, then listens for a local change. No polling.
exports('getSuiteTheme', function()
    return settings.theme, syncTarget, defaultTheme
end)

local function syncTheme()
    TriggerEvent('ox_lib:suiteThemeChanged', settings.theme, syncTarget, defaultTheme)
end

-- The host retains the old renderer during a switch. Quarantine each failed
-- renderer until restart; never accept a stale response or an arbitrary path.
RegisterNUICallback('suiteThemeFailed', function(data, cb)
    local name = settings.theme
    if type(data) ~= 'table' or data.theme ~= name or not allowed[name] then
        return cb({ theme = allowed[name] and name or false, stale = true })
    end

    allowed[name] = nil
    for i, option in ipairs(options) do
        if option.value == name then table.remove(options, i) break end
    end
    if safeGetKvp(GetResourceKvpString, 'suite_theme') == name then
        DeleteResourceKvp('suite_theme')
    end

    local fallback = (canChoose and allowed[data.fallback] and data.fallback)
        or (allowed[defaultTheme] and defaultTheme)
        or (options[1] and options[1].value)
    canChoose = canChoose and #options > 1
    if not fallback then
        cb({ theme = false })
        print('^1[ox_lib] No permitted interface could load. Check the suite web files and ox:availableThemes.^0')
        return
    end

    if requestedTheme == name then requestedTheme = fallback end
    settings.theme = fallback
    cb({ theme = fallback })
    syncTheme()
    lib.notify({
        id = 'ox_lib:themeUnavailable',
        type = 'error',
        description = locale('ui.settings.theme_unavailable', themeLabels[name], themeLabels[fallback]),
    })
end)

local waitingForIdle = false
local function selectTheme(value)
    if not canChoose or not allowed[value] or value == requestedTheme then return end
    requestedTheme = value
    SetResourceKvp('suite_theme', value)
    if waitingForIdle then return end

    -- A replaced renderer cannot finish a progress or skill promise. Keep the
    -- current one until it and any focused menu are done. Latest request wins.
    waitingForIdle = true
    while requestedTheme ~= settings.theme and (lib.progressActive() or lib.skillCheckActive() or IsNuiFocused()) do
        Wait(100)
    end
    waitingForIdle = false
    if requestedTheme == settings.theme then return end

    settings.theme = requestedTheme
    SendNUIMessage({ action = 'suiteTheme', data = { theme = settings.theme } })
    syncTheme()
end

local function set(key, value)
    if settings[key] == value then return false end

    settings[key] = value
    local valueType = type(value)

    if valueType == 'nil' then
        DeleteResourceKvp(key)
    elseif valueType == 'string' then
        SetResourceKvp(key, value)
    elseif valueType == 'table' then
        SetResourceKvp(key, json.encode(value))
    elseif valueType == 'number' then
        SetResourceKvp(key, ('%.2f'):format(value))
    elseif valueType == 'boolean' then
        if key == 'notification_audio' then
            SetResourceKvpInt(key, value and 1 or 0)
        else
            SetResourceKvp(key, value and '1' or '0')
        end
    else
        return false
    end

    return true
end

-- Show target preferences only for a running build that understands these KVPs.
local function appendTargetSettings(rows)
    if cache.game ~= 'fivem' or GetResourceState('ox_target') ~= 'started'
        or GetResourceMetadata('ox_target', 'drs_target_preferences', 0) ~= '1' then return end

    local first = #rows + 1
    local function toggle(key, default)
        settings[key] = getBooleanSetting(key, default)
        rows[#rows + 1] = {
            type = 'checkbox', setting = key, label = locale('ui.settings.' .. key),
            checked = settings[key],
        }
    end

    toggle('target_compact', true)
    rows[first].section = locale('ui.settings.targeting')
    local quick = GetConvarInt('ox_target:quickInteract', -1)
    if quick ~= 0 then toggle('target_quick', quick == 1) end
    if GetConvarInt('ox_target:stabilization', 100) > 0 then toggle('target_stabilize', true) end
end

RegisterCommand('ox_lib', function()
    if lib.skillCheckActive() or lib.getOpenMenu() or lib.getOpenContextMenu() then return end
    local inputSettings = {
        {
            type = 'checkbox',
            setting = 'notification_audio',
            label = locale('ui.settings.notification_audio'),
            checked = settings.notification_audio,
        },
        {
            type = 'select',
            setting = 'notification_position',
            label = locale('ui.settings.notification_position'),
            options = {
                { label = locale('ui.position.top-right'),    value = 'top-right' },
                { label = locale('ui.position.top'),          value = 'top' },
                { label = locale('ui.position.top-left'),     value = 'top-left' },
                { label = locale('ui.position.center-right'), value = 'center-right' },
                { label = locale('ui.position.center-left'),  value = 'center-left' },
                { label = locale('ui.position.bottom-right'), value = 'bottom-right' },
                { label = locale('ui.position.bottom'),       value = 'bottom' },
                { label = locale('ui.position.bottom-left'),  value = 'bottom-left' },
            },
            default = settings.notification_position,
            required = true,
            icon = 'message',
        },
        {
            type = 'slider',
            setting = 'interface_scale',
            label = locale('ui.settings.interface_scale'),
            min = 75,
            max = 125,
            step = 5,
            default = math.floor(settings.ui_scale * 100 + 0.5),
        },
        {
            type = 'checkbox',
            setting = 'interface_sounds',
            label = locale('ui.settings.interface_sounds'),
            checked = settings.ui_sounds,
        },
        {
            type = 'slider',
            setting = 'interface_sound_volume',
            label = locale('ui.settings.interface_sound_volume'),
            min = 0,
            max = 100,
            step = 5,
            default = math.floor(settings.ui_sound_volume * 100 + 0.5),
        },
        {
            type = 'checkbox',
            setting = 'reduced_motion',
            label = locale('ui.settings.reduced_motion'),
            checked = settings.reduced_motion,
        },
    }

    if canChoose then
        table.insert(inputSettings, 1, {
            type = 'select',
            setting = 'theme',
            section = locale('ui.settings.appearance'),
            label = locale('ui.settings.theme'),
            options = options,
            default = requestedTheme,
            required = true,
            icon = 'palette',
        })
    end

    if settings.theme == 'nexus' or settings.theme == 'workhorse' then
        inputSettings[#inputSettings + 1] = {
            type = 'select',
            setting = 'radial_position',
            label = locale('ui.settings.radial_position'),
            options = {
                { label = locale('ui.position.left'),   value = 'left' },
                { label = locale('ui.position.center'), value = 'center' },
                { label = locale('ui.position.right'),  value = 'right' },
            },
            default = settings.radial_position,
            required = true,
            icon = 'bullseye',
        }
    end

    if controllerEnabled then
        inputSettings[#inputSettings + 1] = {
            type = 'select',
            setting = 'controller',
            label = locale('ui.settings.controller'),
            options = {
                { label = 'Xbox', value = 'xbox' },
                { label = 'PlayStation', value = 'playstation' },
                { label = locale('ui.settings.controller_off'), value = 'off' },
            },
            default = settings.controller_symbols,
            required = true,
            icon = 'gamepad',
        }
    end

    local hintOptions = {
        { label = locale('ui.settings.hints_auto'), value = 'auto' },
        { label = locale('ui.settings.hints_mouse'), value = 'mouse' },
        { label = locale('ui.settings.hints_keyboard'), value = 'keyboard' },
        { label = locale('ui.settings.hints_both'), value = 'both' },
    }
    if controllerEnabled then
        hintOptions[#hintOptions + 1] = { label = locale('ui.settings.controller'), value = 'controller' }
    end
    hintOptions[#hintOptions + 1] = { label = locale('ui.settings.controller_off'), value = 'off' }

    inputSettings[#inputSettings + 1] = {
        type = 'select',
        setting = 'control_hints',
        label = locale('ui.settings.control_hints'),
        options = hintOptions,
        default = settings.control_hints,
        required = true,
        icon = 'keyboard',
    }

    if userLocales then
        table.insert(inputSettings,
            {
                type = 'select',
                setting = 'locale',
                label = locale('ui.settings.locale'),
                searchable = true,
                description = locale('ui.settings.locale_description', settings.locale),
                options = GlobalState['ox_lib:locales'],
                default = settings.locale,
                required = true,
                icon = 'book',
            })
    end

    appendTargetSettings(inputSettings)
    local input = lib.inputDialog(locale('settings'), inputSettings, { size = 'lg', playerSettings = true }) --[[@as table?]]

    if type(input) ~= 'table' or #input ~= #inputSettings then return end

    -- Optional controls differ by theme, controller support, locale and installed
    -- target. Map the submitted array back to the rows we actually displayed.
    local values = {}
    for i, row in ipairs(inputSettings) do
        values[row.setting] = input[i]
    end
    for _, key in ipairs({ 'target_compact', 'target_quick', 'target_stabilize' }) do
        if type(values[key]) == 'boolean' then set(key, values[key]) end
    end
    if hintChoices[values.control_hints] then set('control_hints', values.control_hints) end
    if controllerChoices[values.controller] then set('controller_symbols', values.controller) end
    if userLocales and set('locale', values.locale) then lib.setLocale(values.locale) end

    set('notification_position', values.notification_position)
    set('notification_audio', values.notification_audio == true)
    set('ui_scale', normalizeNumber((tonumber(values.interface_scale) or 100) / 100, 0.75, 1.25, defaultUiScale))
    set('ui_sounds', values.interface_sounds == true)
    set('ui_sound_volume', normalizeNumber((tonumber(values.interface_sound_volume) or 25) / 100, 0.0, 1.0, defaultUiSoundVolume))
    set('reduced_motion', values.reduced_motion == true)
    if validRadialPosition(values.radial_position) then set('radial_position', values.radial_position) end

    SendNUIMessage({
        action = 'updateConfig',
        data = {
            uiScale = settings.ui_scale,
            radialPosition = settings.radial_position,
            uiSounds = settings.ui_sounds,
            uiSoundVolume = settings.ui_sound_volume,
            reducedMotion = settings.reduced_motion,
            controllerSymbols = settings.controller_symbols,
            controlHints = settings.control_hints,
        }
    })
    selectTheme(values.theme)
end)

return settings
