import React from 'react';
import BrandMark from '../../../components/BrandMark';

interface Props {
  title: string;
  index: number;
  total: number;
}

const Header: React.FC<Props> = ({ title, index, total }) => (
  <div className="ox-list-menu__header">
    <BrandMark variant="header" showText={false} />
    <div className="ox-list-menu__heading" role="heading" aria-level={1}>
      {title}
    </div>
    <span className="ox-list-menu__index">
      {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
    </span>
  </div>
);

export default React.memo(Header);
