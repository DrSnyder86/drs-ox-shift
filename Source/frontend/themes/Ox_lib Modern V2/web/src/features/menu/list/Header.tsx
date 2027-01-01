import { Box, Text } from '@mantine/core';
import React from 'react';
import BrandMark from '../../../components/BrandMark';
import { useConfig } from '../../../providers/ConfigProvider';

const Header: React.FC<{ title: string }> = ({ title }) => {
  const { config } = useConfig();

  return (
    <Box className="ox-list-menu__header">
      {config.brandingEnabled && <BrandMark variant="header" showText={false} />}
      <Text className="ox-list-menu__heading">{title}</Text>
    </Box>
  );
};

export default React.memo(Header);
