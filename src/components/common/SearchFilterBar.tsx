import React from 'react';
import { Search } from 'lucide-react';

export interface FilterConfig {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ label: string; value: string }>;
}

interface SearchFilterBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder?: string;
  filters?: FilterConfig[];
  rightContent?: React.ReactNode;
}

export const SearchFilterBar: React.FC<SearchFilterBarProps> = ({
  search,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters = [],
  rightContent,
}) => {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative flex-1 min-w-[200px] sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full rounded-lg border border-[#E2E7EE] bg-white py-2 pl-9 pr-3 text-sm text-[#202B3C] transition focus:border-[#075A96] focus:outline-none focus:ring-2 focus:ring-[#075A96]/15"
          />
        </div>

        {filters.map((filter) => (
          <select
            key={filter.id}
            aria-label={filter.label}
            value={filter.value}
            onChange={(e) => filter.onChange(e.target.value)}
            className="w-full rounded-lg border border-[#E2E7EE] bg-white px-3 py-2 text-sm text-[#202B3C] transition focus:border-[#075A96] focus:outline-none focus:ring-2 focus:ring-[#075A96]/15 sm:w-auto"
          >
            {filter.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ))}
      </div>

      {rightContent && <div className="flex items-center gap-2">{rightContent}</div>}
    </div>
  );
};
