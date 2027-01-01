import BrandMark from '../../../../components/BrandMark';

const MenuDivider = () => (
  <div className="ox-menu-divider" aria-hidden="true">
    <div className="ox-menu-divider__seal">
      <BrandMark variant="header" showText={false} />
    </div>
  </div>
);

export default MenuDivider;
