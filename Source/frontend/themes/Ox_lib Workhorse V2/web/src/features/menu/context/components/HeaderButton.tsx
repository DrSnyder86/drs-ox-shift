import { IconProp } from '@fortawesome/fontawesome-svg-core';
import LibIcon from '../../../../components/LibIcon';

interface Props {
  label: string;
  icon: IconProp;
  canClose?: boolean;
  iconSize: number;
  handleClick: () => void;
}

const HeaderButton: React.FC<Props> = ({ label, icon, canClose, iconSize, handleClick }) => {
  return (
    <button
      aria-label={label}
      type="button"
      className="ox-context-menu__utility"
      disabled={canClose === false}
      onClick={handleClick}
    >
      <LibIcon icon={icon} fontSize={iconSize} fixedWidth />
    </button>
  );
};

export default HeaderButton;
