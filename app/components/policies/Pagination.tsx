export function Pagination({
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  onPageSizeChange,
}: {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}) {
  return (
    <footer className="pagination">
      <label>
        Rows per page:
        <select value={pageSize} onChange={(event) => onPageSizeChange(Number(event.target.value))}>
          {[10, 20, 50].map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
      <span>
        {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, total)} of {total}
      </span>
      <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        ‹
      </button>
      {getVisiblePages(page, totalPages).map((pageNumber) => (
        <button className={pageNumber === page ? "active-page" : ""} key={pageNumber} type="button" onClick={() => onPageChange(pageNumber)}>
          {pageNumber}
        </button>
      ))}
      <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        ›
      </button>
    </footer>
  );
}

function getVisiblePages(page: number, totalPages: number) {
  return Array.from({ length: Math.min(5, totalPages) }, (_, index) => Math.max(1, Math.min(totalPages - 4, page - 2)) + index);
}

