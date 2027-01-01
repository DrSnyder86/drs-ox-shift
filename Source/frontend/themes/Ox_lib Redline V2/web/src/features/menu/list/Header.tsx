import { Box, Text } from '@mantine/core';
import React from 'react';
import BrandMark from '../../../components/BrandMark';
import { useConfig } from '../../../providers/ConfigProvider';

const Header: React.FC<{ title: string; selected: number; count: number }> = ({ title, selected, count }) => {
  const { config } = useConfig();

  return (
    <Box className="ox-list-menu__header">
      {config.brandingEnabled && <BrandMark variant="header" showText={false} />}
      <Text role="heading" aria-level={1} className="ox-list-menu__heading">
        {title}
      </Text>
      <span className="ox-list-menu__position" aria-hidden="true">
        <b>{String(selected + 1).padStart(2, '0')}</b> / {String(count).padStart(2, '0')}
      </span>
    </Box>
  );
};

export default React.memo(Header);
