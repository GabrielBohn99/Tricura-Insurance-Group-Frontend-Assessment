import { REGIONS } from "../../lib/policy-constants";
import type { PolicyFilters } from "../../lib/policies";

export function FilterDialog({
  draft,
  onChange,
  onClose,
  onReset,
  onApply,
}: {
  draft: PolicyFilters;
  onChange: (draft: PolicyFilters) => void;
  onClose: () => void;
  onReset: () => void;
  onApply: () => void;
}) {
  const update = (partial: Partial<PolicyFilters>) => onChange({ ...draft, ...partial });

  return (
    <div className="modal-backdrop" role="presentation">
      <dialog className="modal" open aria-labelledby="filters-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close filters">
          ×
        </button>
        <h2 id="filters-title">Filters</h2>
        <p>Narrow the policy list. Filters are combined with AND.</p>

        <fieldset>
          <legend>Region</legend>
          <div className="checkbox-row">
            {REGIONS.map((region) => (
              <label key={region}>
                <input
                  type="checkbox"
                  checked={draft.regions.includes(region)}
                  onChange={(event) => update({ regions: event.target.checked ? [region] : [] })}
                />
                {region}
              </label>
            ))}
          </div>
        </fieldset>

        <FilterInputs
          title="Effective date range"
          firstLabel="From"
          secondLabel="To"
          firstType="date"
          secondType="date"
          firstValue={draft.effectiveFrom}
          secondValue={draft.effectiveTo}
          onFirst={(effectiveFrom) => update({ effectiveFrom })}
          onSecond={(effectiveTo) => update({ effectiveTo })}
        />
        <FilterInputs
          title="Premium range ($)"
          firstLabel="Min"
          secondLabel="Max"
          firstValue={draft.premiumMin}
          secondValue={draft.premiumMax}
          onFirst={(premiumMin) => update({ premiumMin })}
          onSecond={(premiumMax) => update({ premiumMax })}
        />
        <FilterInputs
          title="Total claims range ($)"
          firstLabel="Min"
          secondLabel="Max"
          firstValue={draft.claimsMin}
          secondValue={draft.claimsMax}
          onFirst={(claimsMin) => update({ claimsMin })}
          onSecond={(claimsMax) => update({ claimsMax })}
        />
        <FilterInputs
          title="Reimbursement risk range"
          firstLabel="Min"
          secondLabel="Max"
          firstValue={draft.riskMin}
          secondValue={draft.riskMax}
          onFirst={(riskMin) => update({ riskMin })}
          onSecond={(riskMax) => update({ riskMax })}
        />

        <footer className="modal-actions">
          <button className="link-button" type="button" onClick={onReset}>
            Reset all
          </button>
          <span />
          <button className="button button-secondary" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="button button-primary" type="button" onClick={onApply}>
            Apply filters
          </button>
        </footer>
      </dialog>
    </div>
  );
}

function FilterInputs({
  title,
  firstLabel,
  secondLabel,
  firstType = "number",
  secondType = "number",
  firstValue,
  secondValue,
  onFirst,
  onSecond,
}: {
  title: string;
  firstLabel: string;
  secondLabel: string;
  firstType?: string;
  secondType?: string;
  firstValue: string;
  secondValue: string;
  onFirst: (value: string) => void;
  onSecond: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend>{title}</legend>
      <div className="input-pair">
        <label>
          {firstLabel}
          <input type={firstType} value={firstValue} min="0" step="0.01" onChange={(event) => onFirst(event.target.value)} />
        </label>
        <label>
          {secondLabel}
          <input type={secondType} value={secondValue} min="0" step="0.01" onChange={(event) => onSecond(event.target.value)} />
        </label>
      </div>
    </fieldset>
  );
}

