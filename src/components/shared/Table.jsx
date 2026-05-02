/**
 * Table — reusable data table with sorting, empty state, and row-click support.
 *
 * Props:
 *   columns      {Array<{ key: string, header: string, render?: (value, row) => ReactNode, sortable?: boolean }>}
 *                Column definitions. `render` is optional; falls back to `row[col.key]`.
 *   data         {Array<object>}   Row data objects.
 *   onRowClick   {(row) => void}   Optional. Called when a row is clicked.
 *   emptyMessage {string}          Optional. Shown when data is empty. Defaults to 'No data available'.
 *   onSort       {(key) => void}   Optional. Called when a sortable column header is clicked.
 *   sortKey      {string}          Optional. The currently sorted column key.
 *   sortDir      {'asc'|'desc'}    Optional. Current sort direction.
 */

/** Sort indicator icon rendered inside sortable column headers */
function SortIndicator({ columnKey, sortKey, sortDir }) {
  const isActive = columnKey === sortKey;

  if (!isActive) {
    // Neutral double-arrow when column is not the active sort
    return (
      <span aria-hidden="true" className="ml-1 inline-flex flex-col leading-none text-gray-400">
        <svg
          className="h-3 w-3"
          viewBox="0 0 10 14"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M5 1L1 5h8L5 1z" fill="currentColor" />
          <path d="M5 13l4-4H1l4 4z" fill="currentColor" />
        </svg>
      </span>
    );
  }

  return (
    <span aria-hidden="true" className="ml-1 inline-flex items-center text-blue-600">
      {sortDir === 'asc' ? (
        // Up arrow
        <svg className="h-3 w-3" viewBox="0 0 10 7" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M5 0L0 7h10L5 0z" fill="currentColor" />
        </svg>
      ) : (
        // Down arrow
        <svg className="h-3 w-3" viewBox="0 0 10 7" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M5 7L10 0H0l5 7z" fill="currentColor" />
        </svg>
      )}
    </span>
  );
}

export default function Table({
  columns = [],
  data = [],
  onRowClick,
  emptyMessage = 'No data available',
  onSort,
  sortKey,
  sortDir,
}) {
  const isClickable = typeof onRowClick === 'function';

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            {columns.map((col) => {
              const isSortable = col.sortable === true;
              const handleHeaderClick = isSortable && typeof onSort === 'function'
                ? () => onSort(col.key)
                : undefined;

              return (
                <th
                  key={col.key}
                  scope="col"
                  onClick={handleHeaderClick}
                  className={[
                    'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500',
                    isSortable ? 'cursor-pointer select-none hover:text-gray-700' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  aria-sort={
                    isSortable && col.key === sortKey
                      ? sortDir === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : undefined
                  }
                >
                  <span className="inline-flex items-center">
                    {col.header}
                    {isSortable && (
                      <SortIndicator
                        columnKey={col.key}
                        sortKey={sortKey}
                        sortDir={sortDir}
                      />
                    )}
                  </span>
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100 bg-white">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-8 text-center text-gray-500"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr
                key={row.id ?? i}
                onClick={isClickable ? () => onRowClick(row) : undefined}
                className={[
                  'transition-colors duration-100',
                  isClickable
                    ? 'cursor-pointer hover:bg-blue-50 active:bg-blue-100'
                    : 'hover:bg-gray-50',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className="whitespace-nowrap px-4 py-3 text-gray-700"
                  >
                    {col.render
                      ? col.render(row[col.key], row)
                      : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
