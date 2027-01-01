import { useReducedMotion } from 'framer-motion';
import { useConfig } from '../providers/ConfigProvider';

export const useOxReducedMotion = (): boolean => {
  const systemReducedMotion = useReducedMotion();
  const { config } = useConfig();

  return config.reducedMotion || Boolean(systemReducedMotion);
};
