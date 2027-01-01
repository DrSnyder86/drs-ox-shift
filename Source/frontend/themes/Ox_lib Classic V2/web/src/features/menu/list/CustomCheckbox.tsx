import LibIcon from '../../../components/LibIcon';

const CustomCheckbox: React.FC<{ checked: boolean }> = ({ checked }) => (
  <span className="ox-list-option__toggle" aria-hidden="true">
    {checked && <LibIcon icon="check" fixedWidth />}
  </span>
);

export default CustomCheckbox;
