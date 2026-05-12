export function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 6 }, (_, index) => (
        <div className="policy-row skeleton-row" key={index}>
          <span className="skeleton-dot" />
          <span>
            <i className="skeleton-line wide" />
            <i className="skeleton-line short" />
          </span>
          <i className="skeleton-pill" />
          <i className="skeleton-line tiny" />
          <i className="skeleton-line" />
          <i className="skeleton-line" />
          <i className="skeleton-line" />
          <i className="skeleton-pill" />
        </div>
      ))}
    </>
  );
}

