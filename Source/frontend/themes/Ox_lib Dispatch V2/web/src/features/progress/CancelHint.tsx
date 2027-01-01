import { Keycap } from '../../components/Keycap';
import { PadHints } from '../../components/PadHints';
import { useControlHints, useControllerState } from '../../hooks/useController';
import { useLocales } from '../../providers/LocaleProvider';

export function CancelHint({ owner, binding }: { owner: 'bar' | 'circle'; binding?: string }) {
  const hints = useControlHints();
  const { active } = useControllerState();
  const { locale } = useLocales();
  if (active !== owner || hints === 'off') return null;
  if (hints === 'controller') return <PadHints />;
  if (!binding) return null;

  return (
    <div className="ox-key-hints ox-progress-cancel" data-for={owner}>
      <span><Keycap name={binding} /> {locale.ui.cancel || 'Cancel'}</span>
    </div>
  );
}
