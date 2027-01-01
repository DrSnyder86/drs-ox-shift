--[[
    https://github.com/overextended/ox_lib

    This file is licensed under LGPL-3.0 or higher <https://www.gnu.org/licenses/lgpl-3.0.en.html>

    Copyright © 2025 Linden <https://github.com/thelindat>
]]

---@alias IconProp 'fas' | 'far' | 'fal' | 'fat' | 'fad' | 'fab' | 'fak' | 'fass'

local controller = require 'resource.controller'
local keepInput, focused

function lib.setNuiFocus(allowInput, disableCursor, menu)
    -- Changing submenu must not replace the pre-menu keep-input state.
    if not focused then keepInput = IsNuiFocusKeepingInput() end
    focused = true
    if controller.focus(menu, allowInput, disableCursor) then return end
    SetNuiFocus(true, not disableCursor)
    SetNuiFocusKeepInput(allowInput)
end

function lib.resetNuiFocus()
    controller.focus()
    SetNuiFocus(false, false)
    SetNuiFocusKeepInput(keepInput or false)
    focused = false
end

AddEventHandler('onClientResourceStop', function(name)
    if name == cache.resource and focused then lib.resetNuiFocus() end
end)
