import { countFilters, getFilterChips, setParam } from "../../lib/policy-url-state";
import type { PolicyFilters } from "../../lib/policies";

export function PolicyToolbar({
  filters,
  hasFilters,
  onClearFilters,
  onOpenFilters,
  onRemoveChip,
  onSearch,
}: {
  filters: PolicyFilters;
  hasFilters: boolean;
  onClearFilters: () => void;
  onOpenFilters: () => void;
  onRemoveChip: (kind: string) => void;
  onSearch: (value: string) => void;
}) {
  return (
    <section className="filter-bar" aria-label="Policy controls">
      <label className="search-field">
        <span>Search policies</span>
        <input value={filters.search} placeholder="Search accounts by name..." onChange={(event) => onSearch(event.target.value)} />
      </label>
      <button className="button button-secondary" type="button" onClick={onOpenFilters}>
        Filters · {countFilters(filters)}
      </button>
      <div className="chips" aria-label="Active filters">
        {getFilterChips(filters).map(([kind, label]) => (
          <button className="chip" key={kind} type="button" onClick={() => onRemoveChip(kind)}>
            {label} <span aria-hidden="true">x</span>
          </button>
        ))}
      </div>
      <button className="link-button" type="button" disabled={!hasFilters} onClick={onClearFilters}>
        Clear all
      </button>
    </section>
  );
}

export function writeSearchParam(params: URLSearchParams, value: string) {
  setParam(params, "q", value);
  params.set("page", "1");
}

