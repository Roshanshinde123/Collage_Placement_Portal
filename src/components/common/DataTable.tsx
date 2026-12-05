import React from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { EmptyState } from './EmptyState';
import { Pagination } from './Pagination';

export interface TableColumn<T> {
  key: string;
  header: string;
  sortable?: boolean;
  align?: 'left' | 'right' | 'center';
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  data: T[];
  columns: TableColumn<T>[];
  keyExtractor: (row: T) => string;
  sortKey?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (key: string) => void;
  page?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  emptyTitle?: string;
  emptyMessage?: string;
  mobileCardRender?: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  sortKey,
  sortDirection,
  onSort,
  page = 1,
  pageSize = 8,
  onPageChange,
  emptyTitle = 'No matching records',
  emptyMessage = 'Try adjusting your search query or active filters.',
  mobileCardRender,
}: DataTableProps<T>) {
  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-[#E2E7EE] bg-white p-6">
        <EmptyState title={emptyTitle} message={emptyMessage} />
      </div>
    );
  }

  const paginated = onPageChange
    ? data.slice((page - 1) * pageSize, page * pageSize)
    : data;

  return (
    <div className="overflow-hidden rounded-xl border border-[#E2E7EE] bg-white shadow-card">
      {/* Desktop / Tablet Table */}
      <div className={`${mobileCardRender ? 'hidden md:block' : 'block'} overflow-x-auto`}>
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E2E7EE] bg-[#F4F6F9] text-xs font-semibold uppercase tracking-wider text-[#667085]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 whitespace-nowrap ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                  }`}
                >
                  {col.sortable && onSort ? (
                    <button
                      type="button"
                      onClick={() => onSort(col.key)}
                      className="inline-flex items-center gap-1 hover:text-slate-900"
                    >
                      <span>{col.header}</span>
                      {sortKey === col.key &&
                        (sortDirection === 'asc' ? (
                          <ArrowUp className="h-3.5 w-3.5 text-[#095395]" />
                        ) : (
                          <ArrowDown className="h-3.5 w-3.5 text-[#095395]" />
                        ))}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {paginated.map((row) => (
              <tr key={keyExtractor(row)} className="transition hover:bg-slate-50/70">
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 align-middle text-slate-700 ${
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                          ? 'text-center'
                          : 'text-left'
                    }`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List (zero horizontal overflow on 375px / 425px) */}
      {mobileCardRender && (
        <div className="divide-y divide-slate-200 md:hidden">
          {paginated.map((row) => (
            <div key={keyExtractor(row)} className="p-4">
              {mobileCardRender(row)}
            </div>
          ))}
        </div>
      )}

      {onPageChange && (
        <Pagination
          currentPage={page}
          totalItems={data.length}
          pageSize={pageSize}
          onPageChange={onPageChange}
        />
      )}
    </div>
  );
}
