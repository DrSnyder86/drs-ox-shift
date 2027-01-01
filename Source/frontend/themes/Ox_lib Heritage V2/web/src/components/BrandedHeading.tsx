import React from 'react';
import BrandMark from './BrandMark';
import { useConfig } from '../providers/ConfigProvider';

const BrandedHeading: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { config } = useConfig();

  if (!config.brandingEnabled) return <>{children}</>;

  return (
    <div className="ox-branded-heading ox-branded-heading--branded">
      <span className="ox-branded-heading__mark">
        <BrandMark variant="compact" />
      </span>
      <div className="ox-branded-heading__copy">{children}</div>
      <span className="ox-branded-heading__balance" aria-hidden="true" />
    </div>
  );
};

export default BrandedHeading;
