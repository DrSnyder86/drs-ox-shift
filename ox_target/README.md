# ox_target | DRS Ox Shift | Community Edition

This build uses the Overextended `ox_target` 1.18.1 manifest. The drs_Dev changes add eight target styles, shared player settings, controller input, control hints and theme sounds.

[Watch the target tours](../docs/ox_target/README.md) · [Installation](../README.md#install) · [Shared configuration](../drs-ox-shift.cfg)

## Install and upgrade

Use the matching `ox_lib` from this repository. The pair needs OneSync and FiveM server artifact 7290 or newer. Put `exec drs-ox-shift.cfg` before `ensure ox_lib` in `server.cfg`, then run `ensure ox_target`. When upgrading, back up and replace both folders and replace any previous `exec drs-ox-v2.cfg` line. Keep the existing resource names.

## Default controls

- **Keyboard and mouse:** Hold **Left Alt** and aim at an interaction. Click to use cursor mode and select an option. Release the key to stop targeting.
- **Controller:** Hold **D-pad Down** for 300 ms, then release it. Navigate with the D-pad. Select with **A / Cross** and go back with **B / Circle**.
- **Player settings:** Open `/ox_lib` to change the theme, control hints and compact target hints. Some settings are available only when the server allows them.

## Server configuration

Edit the shared config and restart. FiveM bindings and saved player choices can override defaults.

| Setting | Effect |
| --- | --- |
| `ox:syncTargetTheme` | `1` follows the player's library theme. `0` keeps the target on the server default. |
| `ox_target:toggleHotkey` | `0` uses hold mode. `1` switches keyboard targeting on or off with each press. |
| `ox_target:controller` | Controller targeting also requires `ox:controller 1` and an enabled player mode. |
| `ox_target:quickInteract` | For a single eligible action, `-1` lets players opt in, `1` starts enabled and `0` disables the feature. |
| `ox_target:stabilization` | Keeps the display visible briefly if aim slips. Input stops immediately. The default is 100 ms. |
| `ox_target:drawSprite` | Limits nearby zone markers. The default is 24. Set to `0` to hide them. |
| `ox_target:debug` | Leave at `0` during normal play. Keep `client/debug.lua` installed even when disabled. |

## Artwork

Community Edition has no target logos. The [menu watermark settings](../ox_lib/README.md#artwork) apply only to `ox_lib` and leave the reticle and target options unchanged.

## Verify and roll back

Test a vehicle door with the default actions enabled, or use a target registered by another script. Confirm a different theme in `/ox_lib` and reopen targeting. With sync enabled, the reticle and options should match. To roll back, stop the server and restore the previous pair and config together.

## Credits and source

[Original ox_target](https://github.com/overextended/ox_target) by Overextended. See the [MIT license](LICENSE) and [changes](CHANGELOG.md). Lua, HTML, CSS and JavaScript are included here. Font licenses are in `web/fonts`. The [Font Awesome Free](https://fontawesome.com/license/free) notice is in `web/fontawesome/css/all.min.css`.
