import React from 'react';
import { useConfig } from '../providers/ConfigProvider';
import { activeThemeName, activeThemePreset } from '../theme/presets';
import './BrandMark.css';

export type BrandMarkVariant = 'identity' | 'header' | 'signature' | 'compact' | 'watermark' | 'ring';

interface BrandMarkProps {
  variant?: BrandMarkVariant;
  className?: string;
  showText?: boolean;
  showTagline?: boolean;
}

const ThemeEmblem = () => (
  <svg viewBox="0 0 64 64" focusable="false">
    <rect x="3" y="3" width="58" height="58" rx="9" fill="#0b0c0f" stroke="#f5f7fb" strokeWidth="4"/>
    <path fill="#f5f7fb" d="M47 15H22a7 7 0 0 0-7 7v20a7 7 0 0 0 7 7h25V38H37v3H24V23h13v3h10Z"/>
    <path fill="#f5f7fb" d="M42 29h8v6h-8z"/>
  </svg>
);

const DefaultWordmark = () => <strong>{activeThemePreset.branding.name}</strong>;

const BrandMark: React.FC<BrandMarkProps> = ({ variant = 'compact', className, showText, showTagline }) => {
  const { config } = useConfig();
  const [failedLogoSources, setFailedLogoSources] = React.useState<string[]>([]);
  const customLogo = config.brandLogo.trim();
  const builtInLogo = activeThemePreset.branding.logo;
  const customName = config.brandName.trim();
  const name = customName || activeThemePreset.branding.name;
  const tagline = config.brandTagline.trim() || activeThemePreset.branding.tagline;
  const displayText = showText ?? (variant === 'identity' || variant === 'signature');
  const displayTagline = showTagline ?? variant === 'identity';
  const logoCandidates = [
    ...(customLogo ? [{ src: customLogo, custom: true }] : []),
    { src: builtInLogo, custom: false },
  ].filter((candidate, index, candidates) => candidates.findIndex(({ src }) => src === candidate.src) === index);
  const activeLogo = logoCandidates.find(({ src }) => !failedLogoSources.includes(src));

  React.useEffect(() => setFailedLogoSources([]), [customLogo, builtInLogo]);

  if (!config.brandingEnabled) return null;

  return (
    <div
      className={['ox-brand-mark', `ox-brand-mark--${variant}`, className].filter(Boolean).join(' ')}
      data-ox-brand-theme={activeThemeName}
      data-ox-brand-variant={variant}
      data-ox-custom-logo={activeLogo?.custom ? 'true' : undefined}
      data-ox-builtin-logo={activeLogo && !activeLogo.custom ? 'true' : undefined}
      aria-hidden="true"
    >
      <span className="ox-brand-mark__emblem">
        {activeLogo ? (
          <img
            src={activeLogo.src}
            alt=""
            onError={() =>
              setFailedLogoSources((current) =>
                current.includes(activeLogo.src) ? current : [...current, activeLogo.src]
              )
            }
          />
        ) : (
          <ThemeEmblem />
        )}
      </span>
      {displayText && (
        <span className="ox-brand-mark__copy">
          {customName ? <strong>{name}</strong> : <DefaultWordmark />}
          {displayTagline && tagline && <small>{tagline}</small>}
        </span>
      )}
    </div>
  );
};

export default React.memo(BrandMark);
