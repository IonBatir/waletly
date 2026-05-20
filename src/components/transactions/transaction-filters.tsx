import { Search, X } from "lucide-react";

import { TransactionType } from "@/types";
import { TabToggle } from "@/components/ui/tab-toggle";

type FilterType = TransactionType | "all";

interface TransactionFiltersProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  filterType: FilterType;
  onFilterTypeChange: (type: FilterType) => void;
  dateFrom: string;
  onDateFromChange: (d: string) => void;
  dateTo: string;
  onDateToChange: (d: string) => void;
}

const TYPE_OPTIONS: { value: FilterType; label: string }[] = [
  { value: "all", label: "All" },
  { value: TransactionType.EXPENSE, label: "Expense" },
  { value: TransactionType.INCOME, label: "Income" },
];

const DATE_INPUT_CLASS =
  "h-11 px-4 rounded-full border border-outline-variant bg-white focus:border-primary focus:ring-1 focus:ring-primary/20 text-[14px] transition-all text-on-surface";

export function TransactionFilters({
  searchQuery,
  onSearchChange,
  filterType,
  onFilterTypeChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
}: TransactionFiltersProps) {
  return (
    <div className="p-6 border-b border-outline-variant flex flex-col md:flex-row md:items-center gap-4 bg-white flex-shrink-0">
      <div
        style={{
          position: "relative",
          flex: "1 1 0%",
          maxWidth: "10rem",
          width: "100%",
        }}
      >
        <Search
          className="w-4 h-4 text-muted"
          style={{
            position: "absolute",
            left: "1rem",
            top: "50%",
            transform: "translateY(-50%)",
            pointerEvents: "none",
          }}
        />
        <input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full h-11 rounded-full border border-outline-variant bg-white focus:border-primary focus:ring-1 focus:ring-primary/20 text-[14px] transition-all placeholder:text-muted"
          style={{
            paddingLeft: "2.75rem",
            paddingRight: "2.5rem",
            color: "#0a0b0d",
          }}
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange("")}
            className="text-muted hover:text-on-surface cursor-pointer"
            style={{
              position: "absolute",
              right: "1rem",
              top: "50%",
              transform: "translateY(-50%)",
            }}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="date"
          value={dateFrom}
          max={dateTo || undefined}
          onChange={(e) => onDateFromChange(e.target.value)}
          className={DATE_INPUT_CLASS}
        />
        <span className="text-[13px] text-on-surface-variant">to</span>
        <input
          type="date"
          value={dateTo}
          min={dateFrom || undefined}
          onChange={(e) => onDateToChange(e.target.value)}
          className={DATE_INPUT_CLASS}
        />
        {(dateFrom || dateTo) && (
          <button
            onClick={() => {
              onDateFromChange("");
              onDateToChange("");
            }}
            className="text-muted hover:text-on-surface cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="md:ml-auto self-start md:self-auto">
        <TabToggle
          options={TYPE_OPTIONS}
          value={filterType}
          onChange={onFilterTypeChange}
        />
      </div>
    </div>
  );
}
