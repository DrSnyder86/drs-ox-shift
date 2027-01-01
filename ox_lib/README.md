# ox_lib | DRS Ox Shift | Community Edition

This build uses the Overextended `ox_lib` 3.39.0 manifest. The drs_Dev changes cover the theme picker, menus, dialogs, notifications, TextUI, progress indicators, skill checks and shared input preferences.

[Watch the menu tours](../docs/ox_lib/README.md) · [Shared configuration](../drs-ox-shift.cfg)

## Install and upgrade

Use OneSync and FiveM server artifact 7290 or newer. Install the matching `ox_target` from this repository. Put `exec drs-ox-shift.cfg` before `ensure ox_lib` in `server.cfg`, then start `ox_target`. Replace any previous `exec drs-ox-v2.cfg` line. Follow the [installation guide](../README.md#install) for backups, upgrades and rollback.

## Player settings

Run `/ox_lib`. Choose a theme under **Appearance** and select **Confirm** to save it on this client. Cancel keeps the previous choice. Switches wait for an active menu, progress action or skill check to finish.

- Adjust interface scale, sound volume, reduced motion, notification position and notification audio.
- Choose automatic hints, mouse, keyboard, both mouse and keyboard, controller or no hints. Turning hints off does not turn off input.
- Select Xbox or PlayStation prompts, or turn controller navigation off. The server can disable controller support.
- On Nexus and Workhorse, choose left, center or right for the radial menu.
- When a script supplies radial actions, use **Z** or hold **D-pad Right** for 350 ms by default.

## Server configuration

Edit the supplied config and restart the server. The file lists the supported values, defaults and optional overrides.

| Setting | Effect |
| --- | --- |
| `ox:defaultTheme` | Starting theme when there is no allowed saved choice. |
| `ox:availableThemes` | Comma-separated IDs in picker order. If the default is absent, the first allowed theme takes its place. |
| `ox:allowThemeSelection` | Set to `0` to enforce the default without deleting saved choices. |
| `ox:lockSkillChecks` | Set to `1` for the Modern dial and timing across all themes. Colors and hints follow the player's theme. |
| `ox:skillCheckStyle` | For unlocked Redline checks, choose `rev_match`, `precision` or `tachometer`. |
| `ox:textUIControllerKeys` | Changes displayed TextUI hints only. Scripts still control the actual bindings. |

## Artwork

Each theme has a built-in watermark for context, list and radial menus, input and alert dialogs, and player settings. It follows the player’s theme. Redline’s bottom progress circle keeps its six-speed shift pattern without numbers.

To hide the watermark, uncomment the line in section 6 of the [shared config](../drs-ox-shift.cfg) and set `setr ox:menuWatermark 0`. To keep it visible but change its strength, leave it enabled and adjust `ox:menuWatermarkOpacity` from `0.00` to `0.20` (default `0.06`). Restart the server after making changes.

## Verify and roll back

Confirm a theme, open a script's menu and try a skill check. Reconnect to verify the saved choice. If you need to revert, stop the server and restore both resources and the old config from the same backup.

## Credits and source

Original [ox_lib](https://github.com/overextended/ox_lib) by Linden, Luke and contributors. See [NOTICE.md](NOTICE.md), [LICENSE](LICENSE) and [changes](CHANGELOG.md). The modified library is distributed under LGPL-3.0-or-later. See the [editable interface source](../Source/README.md) and [web dependency notices](WEB-NOTICES.txt). Font licenses are in `web/build/fonts`.
