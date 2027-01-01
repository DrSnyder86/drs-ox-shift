-- A single, resolved policy from ox_lib. Never query another resource per frame.
local palettes = require 'client.palettes'
local suite = { theme = 'modern', palette = palettes.modern }

local function choose(preferred, sync, fallback)
    local name = sync ~= false and preferred or fallback
    if not palettes[name] then name = palettes[fallback] and fallback or 'modern' end
    suite.theme, suite.palette = name, palettes[name]
    return name
end

function suite.refresh()
    -- Startup may race the export or the owner may have an older ox_lib.
    local ok, preferred, sync, fallback = pcall(function() return exports.ox_lib:getSuiteTheme() end)
    if ok then return choose(preferred, sync, fallback) end
    return choose(nil, false, GetConvar('ox:defaultTheme', 'modern'):lower())
end

AddEventHandler('ox_lib:suiteThemeChanged', function(preferred, sync, fallback)
    SendNUIMessage({ event = 'suiteTheme', theme = choose(preferred, sync, fallback) })
end)

-- Warm just the active skin. input.open also resolves it on each session, so a
-- late ox_lib start cannot permanently leave the HUD on the fallback theme.
RegisterNUICallback('suiteTheme', function(_, cb)
    cb({ theme = suite.refresh() })
end)

return suite
