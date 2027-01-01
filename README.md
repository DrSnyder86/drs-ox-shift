# DRS Ox Shift · Community Edition

**Eight themes for FiveM · Keyboard, mouse and controller support**

Players can choose their own theme for `ox_lib` and `ox_target` on the same server. Switch between Dispatch on patrol and Redline in the garage, or pick a favorite in `/ox_lib` and keep it across sessions.

**[Try all eight themes in your browser](https://drsdev.dev/scripts/drs-ox-shift#preview)** · **[Download Community Edition](https://github.com/DrSnyder86/drs-ox-shift/releases)** · [Watch the trailer on YouTube](https://youtu.be/7g0fSzphBqM)

[Install](#install) · [Compare the controls](#player-controls) · [Browse the themes](#eight-themes)

[![Watch the DRS Ox Shift Community Edition trailer on YouTube. Compare all eight themes with a keyboard, mouse or controller.](docs/trailer.webp)](https://youtu.be/7g0fSzphBqM)

[Server settings](#server-settings) · [Upgrade](#upgrade) · [Troubleshooting](#troubleshooting)

## Eight themes

[![DRS Ox Shift: animated radial menu comparison, from Modern through Classic, Redline, Ironclad, Heritage, Dispatch, Workhorse and Nexus](docs/themes.gif)](docs/ox_lib/README.md)

Select a screenshot to watch the full menu tour, including progress indicators and a skill check. The GIF beside it shows the matching target, from the first action to a submenu and back.

| ox_lib · UI | ox_target · Target |
| :--- | :--- |
| **Modern** · Appearance picker<br>[<img src="docs/ox_lib/modern/settings.webp" width="832" alt="Modern: the eight theme cards in the Appearance picker">](docs/ox_lib/modern/README.md)<br>[Menu tour](docs/ox_lib/modern/README.md) · [14 screenshots](docs/ox_lib/modern/README.md#screenshots) | **Modern - Target menu**<br>[![Modern target: selecting Charge settings at the EV charging bay](docs/ox_target/modern/walkthrough.gif)](docs/ox_target/modern/README.md)<br>[Target gallery](docs/ox_target/modern/README.md) · [Full-size GIF](docs/ox_target/modern/walkthrough.gif) |
| **Classic** · Garage terminal<br>[<img src="docs/ox_lib/classic/list.webp" width="832" alt="Classic: the garage list in a terminal with a white selection bar">](docs/ox_lib/classic/README.md)<br>[Menu tour](docs/ox_lib/classic/README.md) · [14 screenshots](docs/ox_lib/classic/README.md#screenshots) | **Classic - Target menu**<br>[![Classic target: selecting Printer controls at the garage printer](docs/ox_target/classic/walkthrough.gif)](docs/ox_target/classic/README.md)<br>[Target gallery](docs/ox_target/classic/README.md) · [Full-size GIF](docs/ox_target/classic/walkthrough.gif) |
| **Redline** · Dashboard radial<br>[<img src="docs/ox_lib/redline/radial.webp" width="832" alt="Redline: a red dashboard dial highlighting the selected vehicle action">](docs/ox_lib/redline/README.md)<br>[Menu tour](docs/ox_lib/redline/README.md) · [14 screenshots](docs/ox_lib/redline/README.md#screenshots) | **Redline - Target menu**<br>[![Redline target: selecting Fit tires at the pit stop](docs/ox_target/redline/walkthrough.gif)](docs/ox_target/redline/README.md)<br>[Target gallery](docs/ox_target/redline/README.md) · [Full-size GIF](docs/ox_target/redline/walkthrough.gif) |
| **Ironclad** · Steel controls<br>[<img src="docs/ox_lib/ironclad/list.webp" width="832" alt="Ironclad: a gunmetal list with a steel header and orange controls">](docs/ox_lib/ironclad/README.md)<br>[Menu tour](docs/ox_lib/ironclad/README.md) · [14 screenshots](docs/ox_lib/ironclad/README.md#screenshots) | **Ironclad - Target menu**<br>[![Ironclad target: selecting Door controls at the freight container](docs/ox_target/ironclad/walkthrough.gif)](docs/ox_target/ironclad/README.md)<br>[Target gallery](docs/ox_target/ironclad/README.md) · [Full-size GIF](docs/ox_target/ironclad/walkthrough.gif) |
| **Heritage** · Card fan<br>[<img src="docs/ox_lib/heritage/radial.webp" width="832" alt="Heritage: cream and burgundy radial menu cards above a vintage coupe">](docs/ox_lib/heritage/README.md)<br>[Menu tour](docs/ox_lib/heritage/README.md) · [14 screenshots](docs/ox_lib/heritage/README.md#screenshots) | **Heritage - Target menu**<br>[![Heritage target: selecting Tune radio at the vintage coupe](docs/ox_target/heritage/walkthrough.gif)](docs/ox_target/heritage/README.md)<br>[Target gallery](docs/ox_target/heritage/README.md) · [Full-size GIF](docs/ox_target/heritage/walkthrough.gif) |
| **Dispatch** · Patrol menu<br>[<img src="docs/ox_lib/dispatch/context.webp" width="832" alt="Dispatch: the blue patrol context menu with additional details">](docs/ox_lib/dispatch/README.md)<br>[Menu tour](docs/ox_lib/dispatch/README.md) · [14 screenshots](docs/ox_lib/dispatch/README.md#screenshots) | **Dispatch - Target menu**<br>[![Dispatch target: selecting Unit status at the patrol unit](docs/ox_target/dispatch/walkthrough.gif)](docs/ox_target/dispatch/README.md)<br>[Target gallery](docs/ox_target/dispatch/README.md) · [Full-size GIF](docs/ox_target/dispatch/walkthrough.gif) |
| **Workhorse** · Work order<br>[<img src="docs/ox_lib/workhorse/input.webp" width="832" alt="Workhorse: a work order form with safety-yellow heading and chevrons">](docs/ox_lib/workhorse/README.md)<br>[Menu tour](docs/ox_lib/workhorse/README.md) · [14 screenshots](docs/ox_lib/workhorse/README.md#screenshots) | **Workhorse - Target menu**<br>[![Workhorse target: selecting Bucket controls at the wheel loader](docs/ox_target/workhorse/walkthrough.gif)](docs/ox_target/workhorse/README.md)<br>[Target gallery](docs/ox_target/workhorse/README.md) · [Full-size GIF](docs/ox_target/workhorse/walkthrough.gif) |
| **Nexus** · Beat Match<br>[<img src="docs/ox_lib/nexus/skill.webp" width="832" alt="Nexus: a neon Beat Match waveform against the night marina">](docs/ox_lib/nexus/README.md)<br>[Menu tour](docs/ox_lib/nexus/README.md) · [14 screenshots](docs/ox_lib/nexus/README.md#screenshots) | **Nexus - Target menu**<br>[![Nexus target: selecting Deck lights at the marina party boat](docs/ox_target/nexus/walkthrough.gif)](docs/ox_target/nexus/README.md)<br>[Target gallery](docs/ox_target/nexus/README.md) · [Full-size GIF](docs/ox_target/nexus/walkthrough.gif) |

[All library screenshots](docs/ox_lib/README.md) · [All target screenshots](docs/ox_target/README.md)

These clips use the Community Edition preview with simulated controller input. The sample scenes illustrate menu interactions. Each theme has its own faint emblem behind menus and dialogs. Community Edition does not add server logos.

## Player controls

[![Keys, mouse buttons and controller buttons light up as the selection changes in Redline.](docs/controls.gif)](https://drsdev.dev/scripts/drs-ox-shift#preview)

<details>
<summary>Watch the mouse wheel and compare controller prompts</summary>

Scroll to **Fit tires** and left-click to open its submenu.

![The mouse wheel moves the selection in Redline. The left button lights up when the tire submenu opens.](docs/mouse.gif)

Compare the same action with the mouse, Xbox **A** and PlayStation **Cross**.

![Mouse, Xbox and PlayStation controls light up together as the same target menu changes.](docs/side-by-side.gif)

</details>

Open `/ox_lib`, choose a theme under **Appearance** and select **Confirm**. Your choice is saved on this client. The target follows your theme by default. Cancel keeps your previous selection.

| Action | Keyboard and mouse | Controller |
| --- | --- | --- |
| Open a radial with registered actions | **Z** | Hold **D-pad Right** for 350 ms |
| Start targeting | Hold **Left Alt** | Hold **D-pad Down** for 300 ms, then release |
| Navigate target options | Arrow keys or mouse wheel | D-pad |
| Select a target option | Enter or click in cursor mode | A / Cross |
| Go back | Esc | B / Circle |

These are the defaults. The target submenu also shows **Backspace** for going back. Players can change hint types, choose Xbox or PlayStation prompts, adjust scale and sound, reduce motion and use compact target hints. Nexus and Workhorse also support left, center and right radial placement.

## Install

Get **`DRS-Ox-Shift-Community-Edition.zip`** from [Releases](https://github.com/DrSnyder86/drs-ox-shift/releases). It includes the matching resource folders, configuration, installation guide and web source. The accompanying `.sha256` file lets you verify the download.

You need a FiveM server with OneSync and server artifact 7290 or newer. Both resources are built. No web build or database import is needed.

1. Stop the server. Back up the current `ox_lib`, `ox_target`, `server.cfg` and any separate settings files outside the resources directory. Save any custom artwork and `ox_lib/created_zones.lua` if present.
2. Extract the Community Edition ZIP outside the server. Move the old resource folders out of the resources directory. Copy **only** `ox_lib` and `ox_target` into it. Keep both folder names unchanged.
3. Place [drs-ox-shift.cfg](drs-ox-shift.cfg) beside `server.cfg`. Review the defaults and merge any overrides you want to keep. The file contains settings for both resources.
4. Put the following lines in `server.cfg`. If you already start either resource directly or through a group, keep one start per resource. Load the config before either starts. Keep your framework's required startup order and start scripts that use the pair afterward.

```cfg
exec drs-ox-shift.cfg
ensure ox_lib
ensure ox_target
```

5. Start the server and [verify the install](#verify-the-install). Keep `docs` and `Source` outside the server.

## Server settings

The [shared config](drs-ox-shift.cfg) includes all settings for both resources. Uncomment any optional settings you want to change, edit their values and restart the server.

| Setting | Default | What it controls |
| --- | --- | --- |
| `ox:defaultTheme` | `modern` | Starting theme for players without an allowed saved choice. |
| `ox:availableThemes` | All eight | Comma-separated theme IDs in picker order. A single ID hides the picker. |
| `ox:allowThemeSelection` | `1` | Set to `0` to enforce the server theme without deleting saved choices. |
| `ox:syncTargetTheme` | `1` | Set to `0` to keep only the target on the server theme. |
| `ox:lockSkillChecks` | `0` | Set to `1` to use Modern’s timing dial for every theme. |
| `ox:menuWatermark` | `1` | Show the active theme’s emblem behind menus and dialogs. Set to `0` to hide it. |
| `ox:menuWatermarkOpacity` | `0.06` | Set the emblem’s opacity from `0.00` to `0.20` (0–20%) for all eight themes. |

## Upgrade

Replace both folders as a pair. Do not extract over an older build: theme files and logos can survive an overlay.

- From V2, replace `exec drs-ox-v2.cfg` with `exec drs-ox-shift.cfg` in `server.cfg`. Do not load both files.
- From V1, remove the `drs-ox:ui` entries for this pair.
- If you copied the settings directly into `server.cfg`, use those lines **or** the `exec` line, not both.

Compare your settings with the new config before restarting. Restore your custom zone data if needed. Upstream version messages refer to the original resources. Installing an upstream ZIP over one folder can remove the DRS Ox Shift changes.

## Verify the install

1. Join the server and open `/ox_lib`. Under **Appearance**, choose a different theme and select **Confirm**.
2. Open a menu from a server script. Hold **Left Alt** over an object with a registered interaction. With the supplied defaults, both interfaces should use the selected theme.
3. Reopen settings, try a different choice and cancel. Reconnect and check that the last confirmed theme remains active. Check the server console and F8 for resource or missing-file errors.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| No theme picker | Set `ox:allowThemeSelection` to `1` and include at least two valid IDs in `ox:availableThemes`. |
| A returning player sees a different default | A saved, allowed choice takes priority. Use `ox:allowThemeSelection 0` to enforce the server default. |
| The target stays on the server theme | Check `ox:syncTargetTheme 1`, the resource names and the startup order. |
| A theme change appears delayed | Close the focused menu or finish the active progress action or skill check. |
| Target settings are missing | Check that the matching `ox_target` is running, then reopen `/ox_lib`. |

Restart after changing the server configuration. Players can change their own preferences without restarting.

## Rollback

Stop the server. Move both new folders aside and restore both backed-up folders and the previous configuration. Remove the new `exec` line if it was not in the backup. Restart and verify a menu and a target before reopening the server.

## Resources and credits

- [ox_lib 3.39.0](ox_lib/README.md): player controls, theme policy, changes and [LGPL-3.0-or-later license](ox_lib/LICENSE). See the [original notice](ox_lib/NOTICE.md).
- [ox_target 1.18.1](ox_target/README.md): interaction controls, target settings, changes and [MIT license](ox_target/LICENSE).
- [Source](Source/README.md): how to rebuild the modified library interface. The Lua and target web files are already in their resource folders.

DRS Ox Shift is a drs_Dev customization of the Overextended resources. The versions above are the versions in the original manifests. See the [web dependency notices](ox_lib/WEB-NOTICES.txt) for additional credits.
