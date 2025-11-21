import React from 'react';

const Skeleton = ({
  variant = 'text',
  width,
  height,
  className = '',
  count = 1,
  ...props
}) => {
  const baseStyles = 'skeleton rounded';

  const variants = {
    text: 'h-4',
    title: 'h-8',
    avatar: 'rounded-full',
    rectangular: 'rounded-lg',
    circular: 'rounded-full',
  };

  const widthStyle = width ? { width } : 'w-full';
  const heightStyle = height ? { height } : '';

  const skeletonElement = (
    <div
      className={`${baseStyles} ${variants[variant]} ${typeof widthStyle === 'string' ? widthStyle : ''} ${heightStyle} ${className}`}
      style={{
        ...(typeof widthStyle === 'object' && widthStyle),
        ...(typeof heightStyle === 'object' && heightStyle),
      }}
      {...props}
    />
  );

  if (count > 1) {
    return (
      <div className="space-y-2">
        {Array.from({ length: count }).map((_, index) => (
          <React.Fragment key={index}>{skeletonElement}</React.Fragment>
        ))}
      </div>
    );
  }

  return skeletonElement;
};

// Preset skeleton components for common use cases
export const CardSkeleton = ({ className = '' }) => {
  return (
    <div className={`bg-white rounded-lg border border-neutral-200 p-4 sm:p-6 ${className}`}>
      <Skeleton variant="title" className="mb-4" width="60%" />
      <Skeleton count={3} className="mb-2" />
      <div className="flex gap-2 mt-4">
        <Skeleton width="80px" height="32px" />
        <Skeleton width="80px" height="32px" />
      </div>
    </div>
  );
};

export const EventCardSkeleton = ({ className = '' }) => {
  return (
    <div className={`bg-white rounded-lg border border-neutral-200 overflow-hidden ${className}`}>
      <Skeleton variant="rectangular" height="200px" className="rounded-none" />
      <div className="p-4">
        <Skeleton variant="title" className="mb-2" width="80%" />
        <Skeleton count={2} className="mb-2" />
        <div className="flex gap-2 mt-4">
          <Skeleton width="60px" height="24px" />
          <Skeleton width="60px" height="24px" />
          <Skeleton width="60px" height="24px" />
        </div>
      </div>
    </div>
  );
};

export const ListSkeleton = ({ count = 5, className = '' }) => {
  return (
    <div className={`space-y-4 ${className}`}>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="flex items-center gap-4">
          <Skeleton variant="circular" width="48px" height="48px" />
          <div className="flex-1">
            <Skeleton width="40%" className="mb-2" />
            <Skeleton width="80%" />
          </div>
        </div>
      ))}
    </div>
  );
};

export const TableSkeleton = ({ rows = 5, columns = 4, className = '' }) => {
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {Array.from({ length: columns }).map((_, index) => (
          <Skeleton key={index} variant="title" height="20px" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {Array.from({ length: columns }).map((_, colIndex) => (
            <Skeleton key={colIndex} height="16px" />
          ))}
        </div>
      ))}
    </div>
  );
};

export default Skeleton;
