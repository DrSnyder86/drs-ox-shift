import { DesktopHints, MouseKey } from '../../components/MouseHints';
import { Keycap } from '../../components/Keycap';
import { useLocales } from '../../providers/LocaleProvider';

// Reflect the native action of the focused control without taking over its keyboard events.
export function fieldAction(target: HTMLElement) {
  if (target.matches('button, a[href]')) return 'select';
  if (target.matches('input[type="checkbox"]')) return 'toggle';
  // A click/drag focuses Mantine's track root; Tab focuses the thumb.
  if (target.closest('[data-slider]')) return 'adjust';
  if (target.matches('textarea')) return 'newline';
  if (target.matches('input')) {
    if (target.closest('[role="combobox"]')) return 'choose';
    if (target.closest('.mantine-TextInput-root, .mantine-PasswordInput-root, .mantine-NumberInput-root')) return 'submit';
  }
}

type Props = {
  action?: ReturnType<typeof fieldAction>;
  canCancel: boolean;
  scrollSelector: string;
};

export function DialogKeyHints({ action, canCancel, scrollSelector }: Props) {
  const { locale } = useLocales();
  return (
    <DesktopHints mouseAction={action === 'toggle' ? 'Toggle' : action === 'adjust' ? 'Adjust' : 'Select'}
      scrollSelector={scrollSelector} className="ox-key-hints ox-dialog-hints ox-dialog-key-hints">
      <span><Keycap name="Tab" />{(!action || action === 'newline') && <MouseKey button="left" />} Move</span>
      {action === 'toggle' && <span><Keycap name="Space" /><MouseKey button="left" /> Toggle</span>}
      {action === 'adjust' && <span><Keycap name="ArrowLeft" /><Keycap name="ArrowRight" /><MouseKey button="left" /> Adjust</span>}
      {action === 'choose' && <span><Keycap name="ArrowUp" /><Keycap name="ArrowDown" /><MouseKey button="left" /> Choose</span>}
      {action === 'newline' && <span><Keycap name="Enter" /> New line</span>}
      {action === 'submit' && <span><Keycap name="Enter" /><MouseKey button="left" /><span>{locale.ui.confirm || 'Confirm'}</span></span>}
      {action === 'select' && <span><Keycap name="Enter" /><MouseKey button="left" /> Select</span>}
      {canCancel && (
        <span className="ox-dialog-key-hints__cancel"><Keycap name="Esc" /><span>{locale.ui.cancel || 'Cancel'}</span></span>
      )}
    </DesktopHints>
  );
}
