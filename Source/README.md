# ox_lib web source | DRS Ox Shift Community Edition

Only use this folder to modify or rebuild the interface. Both server resources already contain their runtime files. Do not copy this folder into FiveM.

## Rebuild

1. Work outside the server. From the repository root, open a terminal in [Source/frontend](frontend).
2. Use Node.js 22 or newer and Bun with text lockfile support. Run `bun install --frozen-lockfile` to install the pinned dependencies and the included patch.
3. Move any previous output aside. Run `node build.mjs Community`. The compiler writes to `output/Community/web/build`.
4. Back up the installed copy. With the test server stopped, replace the top-level HTML, CSS and JavaScript in `ox_lib/web/build` as a set. Keep the installed fonts and the eight theme emblems in `ox_lib/web/build/branding/themes/`. Generated chunk filenames can change between builds.
5. Restart the test server, confirm a theme in `/ox_lib` and try a menu, progress action and skill check. Restore the backup if the interface fails to load.

This folder contains the modified library UI sources, the shared theme picker and build script, the dependency lockfile, patch and original license notices. The Lua files and the editable target web files are in the two resource folders. The production build does not use the development preview.
