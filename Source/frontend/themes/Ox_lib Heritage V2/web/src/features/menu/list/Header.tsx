import React from 'react';
import MenuDivider from '../context/components/MenuDivider';

const Header: React.FC<{ title: string }> = ({ title }) => (
  <>
    <div className="ox-list-menu__header">
      <div className="ox-list-menu__heading" role="heading" aria-level={1}>
        {title}
      </div>
    </div>
    <MenuDivider />
  </>
);

export default React.memo(Header);
