// Apply only to the Shift build. The standalone V2 sources keep their own layout.
export function transformPrint(code, file) {
  function replace(anchor, content) {
    const matches = code.match(anchor);
    if (!matches || matches.length !== 1) throw Error('Review the menu print hook in ' + file);
    code = code.replace(anchor, content);
  }

  if (file === 'providers/ConfigProvider.tsx') {
    replace(/  brandOpacity: number;/g, `$&
  menuWatermark: boolean;
  menuWatermarkOpacity: number;
  brandScale: number;`);
    replace(/  brandOpacity: clampBrandOpacity\(config\?\.brandOpacity\),/g, `$&
  menuWatermark: config?.menuWatermark !== false,
  menuWatermarkOpacity: typeof config?.menuWatermarkOpacity === 'number' && Number.isFinite(config.menuWatermarkOpacity)
    ? Math.max(0, Math.min(0.2, config.menuWatermarkOpacity)) : 0.06,
  brandScale: typeof config?.brandScale === 'number' && Number.isFinite(config.brandScale)
    ? Math.max(0.75, Math.min(1.5, config.brandScale)) : 1.25,`);
    replace(/  return <ConfigCtx.Provider/g, `  useLayoutEffect(() => {
    if (BRANDING_EDITION_ENABLED) document.documentElement.style.setProperty('--ox-brand-scale', String(config.brandScale));
  }, [config.brandScale]);

$&`);
    return code;
  }

  // Place the art inside the stationary panel, outside its scrolling or paged content.
  switch (file) {
    case 'features/menu/context/ContextMenu.tsx':
      replace(/<ScaleFade visible=\{visible\}>/g, '$&<MenuPrint placement="rail" />');
      break;
    case 'features/menu/list/index.tsx':
      replace(/className="ox-list-menu" [^>]+>/g, '$&<MenuPrint placement="rail" />');
      break;
    case 'features/menu/radial/index.tsx':
      if (code.includes('ox-classic-radial__tiles')) {
        replace(/<div className="ox-classic-radial__tiles">/g, '$&<MenuPrint placement="radial" />');
      } else {
        replace(/<div className="ox-\w+-radial__(?:fan|stations)"/g, '<MenuPrint placement="radial" />$&');
      }
      break;
    case 'features/dialog/InputDialog.tsx':
      replace(/\{pad\.editor\}/g, '<MenuPrint placement={settings ? "settings" : "input"} />$&');
      break;
    case 'features/dialog/AlertDialog.tsx':
      replace(/<Stack className="ox-alert-dialog__content">/g, '<MenuPrint placement="alert" />$&');
      break;
    default:
      return code;
  }
  return "import { MenuPrint } from './suite/MenuPrint';\n" + code;
}
