# ox_lib changes

## 3.39.0 | DRS Ox Shift

This is the drs_Dev variant of the 3.39.0 base, not an upstream version change.

- Added eight selectable themes and in-menu previews. Players can save a choice locally. Servers can restrict the list, lock the theme or standardize skill checks.
- Updated the menus, dialogs, notifications, TextUI, progress indicators, radial controls and skill checks.
- Added keyboard, mouse and controller hints, controller input for dialogs, shared audio and motion preferences, and target settings.
- Added a built-in menu watermark for each theme. Server owners can hide it with `ox:menuWatermark` or adjust its opacity with `ox:menuWatermarkOpacity`.
- Community Edition omits server logos and development-only UI test commands.
- Updated the center of Redline's bottom progress circle in Community Edition to an unnumbered six-speed shift pattern.

When upgrading, replace both resources and load `drs-ox-shift.cfg` before starting them. See the installation guide in the project README for migration and rollback.
