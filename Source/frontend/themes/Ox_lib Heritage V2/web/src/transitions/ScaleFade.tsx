import { AnimatePresence, motion } from 'framer-motion';
import { activeThemePreset } from '../theme/presets';
import { useOxReducedMotion } from '../hooks/useOxReducedMotion';

const ScaleFade: React.FC<{
  visible: boolean;
  children: React.ReactNode;
  onExitComplete?: () => void;
  fadeOnly?: boolean;
}> = ({
  visible,
  children,
  onExitComplete,
  fadeOnly = false,
}) => {
  const reducedMotion = useOxReducedMotion();
  const stationary = fadeOnly || reducedMotion;
  const { motion: motionPreset } = activeThemePreset;

  return (
    <>
      <AnimatePresence onExitComplete={onExitComplete}>
        {visible && (
          <motion.div
            initial={
              stationary
                ? { opacity: 0 }
                : { opacity: 0, y: motionPreset.initialY, scale: motionPreset.initialScale }
            }
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
              transition: {
                duration: reducedMotion ? 0.01 : motionPreset.enterDuration,
                ease: motionPreset.enterEase,
              },
            }}
            exit={{
              opacity: 0,
              y: stationary ? 0 : motionPreset.exitY,
              scale: stationary ? 1 : motionPreset.exitScale,
              transition: {
                duration: reducedMotion ? 0.01 : motionPreset.exitDuration,
                ease: motionPreset.exitEase,
              },
            }}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ScaleFade;
