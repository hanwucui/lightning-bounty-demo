"use client";

export type TodoFilter = "all" | "active" | "completed";

interface FilterTabsProps {
  value: TodoFilter;
  onChange: (filter: TodoFilter) => void;
}

const FILTERS: Array<{ value: TodoFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
];

export function FilterTabs({ value, onChange }: FilterTabsProps) {
  return (
    <div className="flex gap-2" aria-label="Todo filters" role="tablist">
      {FILTERS.map((filter) => {
        const selected = filter.value === value;

        return (
          <button
            key={filter.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(filter.value)}
            className={`rounded border px-3 py-1 text-sm font-medium ${
              selected
                ? "border-accent bg-accent text-bg"
                : "border-fg/20 text-fg hover:border-accent"
            }`}
          >
            {filter.label}
          </button>
        );
      })}
    </div>
  );
}
