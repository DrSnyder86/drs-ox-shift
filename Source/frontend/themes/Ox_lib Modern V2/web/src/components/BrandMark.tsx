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

const ThemeEmblem: React.FC = () => {
  if (activeThemeName === 'redline') {
    return (
      <svg viewBox="0 0 64 64" focusable="false">
        <polygon points="7,47 23,17 34,17 18,47" />
        <polygon points="24,47 42,9 54,9 36,47" />
        <polygon className="ox-brand-mark__accent" points="39,47 51,24 59,24 47,47" />
        <path className="ox-brand-mark__detail" d="M6 54h48" />
      </svg>
    );
  }

  if (activeThemeName === 'ironclad') {
    return (
      <svg viewBox="0 0 64 64" focusable="false">
        <path className="ox-brand-mark__outline" d="M14 5h36l9 9v36l-9 9H14l-9-9V14z" />
        <circle cx="15" cy="15" r="2.25" />
        <circle cx="49" cy="15" r="2.25" />
        <circle cx="15" cy="49" r="2.25" />
        <circle cx="49" cy="49" r="2.25" />
        <path className="ox-brand-mark__accent" d="M18 27h28v10H18z" />
        <path className="ox-brand-mark__detail" d="M24 22v20M40 22v20" />
      </svg>
    );
  }

  if (activeThemeName === 'dispatch') {
    return (
      <svg viewBox="0 0 64 64" focusable="false">
        <path className="ox-brand-mark__outline" d="M32 5 53 13v17c0 14-7.8 23-21 29C18.8 53 11 44 11 30V13z" />
        <path
          className="ox-brand-mark__detail"
          d="M22 19c-4.2 3.1-6.5 7.5-6.5 13s2.3 9.9 6.5 13M42 19c4.2 3.1 6.5 7.5 6.5 13S46.2 41.9 42 45"
        />
        <path className="ox-brand-mark__signal" d="m19 33 7-1 4-8 5 17 4-9 6 1" />
        <rect className="ox-brand-mark__accent" x="28" y="28" width="8" height="8" transform="rotate(45 32 32)" />
      </svg>
    );
  }

  if (activeThemeName === 'workhorse') {
    return (
      <svg viewBox="0 0 64 64" focusable="false">
        <path className="ox-brand-mark__outline" d="M13 7h38l9 12v26L51 57H13L4 45V19z" />
        <circle cx="14" cy="19" r="2.25" />
        <circle cx="50" cy="45" r="2.25" />
        <path className="ox-brand-mark__detail" d="M20 47 28 17h8l8 30M32 18v8m0 6v6m0 6v4" />
        <path className="ox-brand-mark__accent" d="M18 45h28v5H18z" />
      </svg>
    );
  }

  if (activeThemeName === 'nexus') {
    return (
      <svg viewBox="0 0 64 64" focusable="false">
        <path className="ox-brand-mark__detail" d="M32 17v8M20 42l7-4M44 42l-7-4" />
        <circle className="ox-brand-mark__outline" cx="32" cy="32" r="11" />
        <circle cx="32" cy="10" r="7" />
        <circle cx="13" cy="46" r="7" />
        <circle cx="51" cy="46" r="7" />
        <circle className="ox-brand-mark__accent" cx="39" cy="28" r="2.6" />
      </svg>
    );
  }

  if (activeThemeName === 'modern') {
    return (
      <svg viewBox="0 0 64 64" focusable="false">
        <circle className="ox-brand-mark__outline" cx="32" cy="32" r="24" />
        <circle className="ox-brand-mark__detail" cx="32" cy="32" r="15" />
        <circle className="ox-brand-mark__accent" cx="32" cy="32" r="3" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" focusable="false">
      <circle className="ox-brand-mark__outline" cx="32" cy="32" r="27" />
      <circle className="ox-brand-mark__detail" cx="32" cy="32" r="21" />
      <path d="M32 15c3 7 7 13 14 17-7 4-11 9-14 17-3-8-7-13-14-17 7-4 11-10 14-17Z" />
      <rect className="ox-brand-mark__accent" x="28.5" y="28.5" width="7" height="7" transform="rotate(45 32 32)" />
    </svg>
  );
};

const DefaultWordmark: React.FC = () => {
  if (activeThemeName === 'redline') {
    return (
      <strong className="ox-brand-mark__wordmark">
        <span>RED</span>
        <span className="ox-brand-mark__word-accent">LINE</span>
        <span className="ox-brand-mark__word-punctuation">/</span>
      </strong>
    );
  }

  if (activeThemeName === 'ironclad') {
    return (
      <strong className="ox-brand-mark__wordmark">
        <span>IRON</span>
        <span className="ox-brand-mark__word-accent">CLAD</span>
      </strong>
    );
  }

  if (activeThemeName === 'dispatch') {
    return (
      <strong className="ox-brand-mark__wordmark ox-brand-mark__wordmark--dispatch">
        <span>DIS</span>
        <span className="ox-brand-mark__word-accent">PATCH</span>
        <span className="ox-brand-mark__word-punctuation">/01</span>
      </strong>
    );
  }

  if (activeThemeName === 'workhorse') {
    return (
      <strong className="ox-brand-mark__wordmark ox-brand-mark__wordmark--workhorse">
        <span>WORK</span>
        <span className="ox-brand-mark__word-accent">HORSE</span>
        <span className="ox-brand-mark__word-punctuation">//</span>
      </strong>
    );
  }

  if (activeThemeName === 'nexus') {
    return (
      <strong className="ox-brand-mark__wordmark ox-brand-mark__wordmark--nexus">
        <span>NE</span>
        <span className="ox-brand-mark__word-accent">X</span>
        <span>US</span>
        <span className="ox-brand-mark__word-punctuation">●</span>
      </strong>
    );
  }

  if (activeThemeName === 'modern') {
    return (
      <strong className="ox-brand-mark__wordmark ox-brand-mark__wordmark--modern">
        <span>modern</span>
        <span className="ox-brand-mark__word-accent">.</span>
      </strong>
    );
  }

  return (
    <strong className="ox-brand-mark__wordmark ox-brand-mark__wordmark--heritage">
      <span className="ox-brand-mark__word-accent">H</span>
      <span>eritage</span>
      <span className="ox-brand-mark__word-punctuation">◆</span>
    </strong>
  );
};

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
