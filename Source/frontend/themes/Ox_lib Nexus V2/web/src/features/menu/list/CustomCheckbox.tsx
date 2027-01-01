import LibIcon from '../../../components/LibIcon';

const CustomCheckbox: React.FC<{ checked: boolean }> = ({ checked }) => (
  <LibIcon aria-hidden="true" className="ox-list-option__toggle" icon={checked ? 'toggle-on' : 'toggle-off'} />
);

export default CustomCheckbox;
