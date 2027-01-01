// The standalone themes keep their own settings layouts. Extend their common
// form at source build time and fail loudly if a future template diverges.
export function transformPicker(code, filename) {
  function replace(anchor, next) {
    const parts = code.split(anchor);
    if (parts.length !== 2) throw new Error(`Unexpected picker template in ${filename}: ${anchor}`);
    code = parts.join(next);
  }

  switch (filename) {
    case 'typings/dialog.ts':
      replace('export type SettingKey =', "export type SettingKey =\n  | 'theme'");
      break;
    case 'features/dialog/InputDialog.tsx':
      replace('<LibIcon icon="bullseye" fixedWidth />{row.section}',
        '<LibIcon icon={row.setting === \'theme\' ? \'palette\' : \'bullseye\'} fixedWidth />{row.section}');
      break;
    case 'features/dialog/SettingsField.tsx':
      code = "import { ThemeCards } from '../../suite/ThemeCards';\n" + code;
      replace("  notification_audio: 'bell',", "  theme: 'palette',\n  notification_audio: 'bell',");
      replace("  if (row.type === 'checkbox') {", `  if (setting === 'theme' && row.type === 'select') {
    return <ThemeCards row={row} field={field} error={error} />;
  }
  if (row.type === 'checkbox') {`);
      break;
    case 'features/dialog/usePadForm.tsx':
      // Left/right already cycles through enabled select values. The tiles
      // show all of them, so A advances rather than opening a duplicate menu.
      replace("if (row.type === 'slider') return move(1);",
        "if (row.type === 'slider' || row.setting === 'theme') return move(1);");
      replace("row.type === 'slider' ? 'Next' :", "row.type === 'slider' || row.setting === 'theme' ? 'Next' :");
      replace('input[type="checkbox"]', 'input[type="checkbox"], .ox-theme-cards input:checked');
      break;
    case 'features/dialog/DialogKeyHints.tsx':
      replace("export function fieldAction(target: HTMLElement) {", `export function fieldAction(target: HTMLElement) {
  if (target.closest('.ox-theme-cards')) return 'theme';`);
      replace("{action === 'adjust' &&", `{action === 'theme' && <span><Keycap name="ArrowLeft" /><Keycap name="ArrowRight" /><MouseKey button="left" /> Choose</span>}
      {action === 'adjust' &&`);
      break;
  }
  return code;
}
