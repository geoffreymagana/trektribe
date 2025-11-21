import React from 'react';

const Grid = ({
  children,
  cols = { xs: 1, sm: 2, md: 3, lg: 4 },
  gap = 4,
  className = '',
  ...props
}) => {
  const gapClass = `gap-${gap}`;
  
  // Build responsive grid classes
  const colsClass = typeof cols === 'number'
    ? `grid-cols-${cols}`
    : `grid-cols-${cols.xs || 1} ${cols.sm ? `sm:grid-cols-${cols.sm}` : ''} ${cols.md ? `md:grid-cols-${cols.md}` : ''} ${cols.lg ? `lg:grid-cols-${cols.lg}` : ''} ${cols.xl ? `xl:grid-cols-${cols.xl}` : ''}`;

  return (
    <div
      className={`grid ${colsClass} ${gapClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Grid;
