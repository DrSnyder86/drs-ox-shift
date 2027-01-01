import LibIcon from '../../../components/LibIcon';

// The focusable row handles keyboard and pointer input and exposes aria-checked.
const CustomCheckbox: React.FC<{ checked: boolean }> = ({ checked }) => (
  <span className="ox-list-option__check" aria-hidden="true">
    {checked && <LibIcon icon="check" />}
  </span>
);

export default CustomCheckbox;
