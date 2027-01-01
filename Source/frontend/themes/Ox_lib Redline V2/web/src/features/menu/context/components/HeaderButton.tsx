import { Button } from '@mantine/core';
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
    <Button
      aria-label={label}
      variant="default"
      className="ox-context-menu__utility"
      disabled={canClose === false}
      onClick={handleClick}
    >
      <LibIcon icon={icon} fontSize={iconSize} fixedWidth />
    </Button>
  );
};

export default HeaderButton;
