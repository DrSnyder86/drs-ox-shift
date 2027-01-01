import { Box, Text } from '@mantine/core';
import React from 'react';
import BrandMark from '../../../components/BrandMark';
import { useConfig } from '../../../providers/ConfigProvider';

const Header: React.FC<{ title: string; current: number; total: number }> = ({ title, current, total }) => {
  const { config } = useConfig();

  return (
    <Box className="ox-list-menu__header">
      {config.brandingEnabled && <BrandMark variant="header" showText={false} />}
      <Text className="ox-list-menu__heading">{title}</Text>
      {total > 1 && (
        <span className="ox-list-menu__count" aria-hidden="true">
          <strong>{String(current).padStart(2, '0')}</strong> / {String(total).padStart(2, '0')}
        </span>
      )}
    </Box>
  );
};

export default React.memo(Header);
