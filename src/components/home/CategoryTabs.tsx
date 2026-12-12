import type { Category, CategoryId } from '@/types/tool';

export type CategoryFilter = 'all' | CategoryId;

interface CategoryTabsProps {
  categories: Category[];
  activeCategory: CategoryFilter;
  onSelect: (category: CategoryFilter) => void;
  counts: Record<CategoryFilter, number>;
}

export default function CategoryTabs({
  categories,
  activeCategory,
  onSelect,
  counts,
}: CategoryTabsProps) {
  const tabs: Array<{ id: CategoryFilter; label: string }> = [
    { id: 'all', label: 'All Tools' },
    ...categories.map((c) => ({ id: c.id, label: c.name })),
  ];

  return (
    <div
      role="tablist"
      aria-label="Calculator categories"
      className="flex flex-wrap items-center gap-2"
    >
      {tabs.map((tab) => {
        const isActive = activeCategory === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(tab.id)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-all ${
              isActive
                ? 'border-slate-900 bg-slate-900 text-white shadow-2xs'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                isActive ? 'bg-white/15 text-white' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {counts[tab.id] ?? 0}
            </span>
          </button>
        );
      })}
    </div>
  );
}
