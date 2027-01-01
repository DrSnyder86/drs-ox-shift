import { useState } from 'react';
import { BRANDING_EDITION_ENABLED, useConfig } from 'core/providers/ConfigProvider';

type Placement = 'rail' | 'settings' | 'input' | 'alert' | 'radial';

export function MenuPrint({ placement }: { placement: Placement }) {
  const { config } = useConfig();
  const [failed, setFailed] = useState('');
  if (!config.menuWatermark || !config.menuWatermarkOpacity ||
      (BRANDING_EDITION_ENABLED && !config.brandingEnabled)) return null;

  const theme = document.documentElement.dataset.oxTheme;
  const fallback = 'branding/themes/' + theme + '.png';
  const logo = BRANDING_EDITION_ENABLED ? config.brandLogo.trim() : '';
  const src = logo && logo !== failed ? logo : fallback;
  if (src === failed) return null;

  return (
    <span className="ox-menu-print" data-placement={placement} data-custom={src !== fallback || undefined}
      aria-hidden="true" style={{ opacity: config.menuWatermarkOpacity }}>
      <img key={src} src={src} alt="" draggable={false} onError={() => setFailed(src)} />
    </span>
  );
}
