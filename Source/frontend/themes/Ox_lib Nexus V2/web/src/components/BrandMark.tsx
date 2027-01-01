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

const ThemeEmblem: React.FC = () => (
  <svg viewBox="0 0 256 256" focusable="false">
    <path fill="var(--nx-peach)" d="M15 88A120 120 0 0 1 241 88Z"/>
    <path fill="var(--nx-pink)" d="M12 97H244A120 120 0 0 1 237 178H19A120 120 0 0 1 12 97Z"/>
    <path fill="var(--nx-aqua)" d="M25 190H231A120 120 0 0 1 211 214H45A120 120 0 0 1 25 190ZM62 228H194A120 120 0 0 1 62 228Z"/>
    <path fill="var(--nx-night)" d="M45 190 80 58H114L151 133 171 58H209L174 190H140L103 115 83 190Z"/>
  </svg>
);

const DefaultWordmark: React.FC = () => (
  <strong className="ox-brand-mark__wordmark">
    <span>NE</span>
    <span className="ox-brand-mark__word-accent">X</span>
    <span>US</span>
  </strong>
);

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
