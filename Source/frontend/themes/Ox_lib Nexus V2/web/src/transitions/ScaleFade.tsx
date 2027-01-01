import { AnimatePresence, motion } from 'framer-motion';
import { activeThemePreset } from '../theme/presets';
import { useOxReducedMotion } from '../hooks/useOxReducedMotion';

const ScaleFade: React.FC<{ visible: boolean; children: React.ReactNode; onExitComplete?: () => void }> = ({
  visible,
  children,
  onExitComplete,
}) => {
  const reducedMotion = useOxReducedMotion();
  const { motion: motionPreset } = activeThemePreset;

  return (
    <>
      <AnimatePresence onExitComplete={onExitComplete}>
        {visible && (
          <motion.div
            initial={
              reducedMotion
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
              y: reducedMotion ? 0 : motionPreset.exitY,
              scale: reducedMotion ? 1 : motionPreset.exitScale,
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
