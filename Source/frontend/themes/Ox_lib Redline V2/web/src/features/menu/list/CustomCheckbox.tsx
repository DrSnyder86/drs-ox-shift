import LibIcon from '../../../components/LibIcon';

// The row owns the checkbox role and input, including controller activation.
const CustomCheckbox: React.FC<{ checked: boolean }> = ({ checked }) => (
  <span aria-hidden="true" className="ox-list-option__check">
    {checked && <LibIcon icon="check" />}
  </span>
);

export default CustomCheckbox;
