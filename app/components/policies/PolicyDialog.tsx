import type React from "react";
import { REGIONS, REVIEW_SEVERITIES } from "../../lib/policy-constants";
import { daysUntil, type PolicyFormState } from "../../lib/policy-form";

export function PolicyDialog({
  mode,
  policyId,
  formState,
  onChange,
  onClose,
  onSubmit,
  onDelete,
  isMutating,
  error,
}: {
  mode: string;
  policyId?: string | null;
  formState: PolicyFormState;
  onChange: (state: PolicyFormState) => void;
  onClose: () => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  onDelete?: () => void;
  isMutating: boolean;
  error: string;
}) {
  const update = (partial: Partial<PolicyFormState>) => onChange({ ...formState, ...partial });
  const updateEffectiveDate = (effectiveDate: string) => update({ effectiveDate, daysUntilRenewal: daysUntil(effectiveDate) });
  const updateReview = (index: number, partial: Partial<PolicyFormState["pendingReviews"][number]>) => {
    const pendingReviews = formState.pendingReviews.map((review, reviewIndex) =>
      reviewIndex === index ? { ...review, ...partial } : review,
    );
    update({ pendingReviews });
  };
  const addReview = () =>
    update({
      pendingReviews: [...formState.pendingReviews, { type: "License", dueDate: formState.effectiveDate, severity: "medium" }],
    });
  const removeReview = (index: number) =>
    update({ pendingReviews: formState.pendingReviews.filter((_, reviewIndex) => reviewIndex !== index) });

  return (
    <div className="modal-backdrop" role="presentation">
      <dialog className="modal policy-modal" open aria-labelledby="policy-form-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close policy form" disabled={isMutating}>
          ×
        </button>
        <header className="policy-modal-header">
          <h2 id="policy-form-title">{mode === "edit" ? "Edit Policy" : "Create New Policy"}</h2>
          {mode === "edit" && policyId ? <p>{policyId}</p> : null}
        </header>

        <form onSubmit={onSubmit} className="policy-form policy-form-detailed">
          <FormSection title="Account">
            <label>
              Account name
              <input required value={formState.accountName} onChange={(event) => update({ accountName: event.target.value })} />
            </label>
            <label>
              Region
              <select value={formState.region} onChange={(event) => update({ region: event.target.value })}>
                {REGIONS.map((region) => (
                  <option key={region} value={region}>
                    {region}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Facility count
              <input
                required
                type="number"
                min="0"
                value={formState.facilities}
                onChange={(event) => update({ facilities: Number(event.target.value) })}
              />
            </label>
          </FormSection>

          <FormSection title="Renewal" columns={2}>
            <label>
              Effective date
              <input required type="date" value={formState.effectiveDate} onChange={(event) => updateEffectiveDate(event.target.value)} />
            </label>
            <label>
              Days until renewal (computed)
              <input readOnly type="number" value={formState.daysUntilRenewal} />
            </label>
          </FormSection>

          <FormSection title="Financials" columns={2}>
            <label>
              Premium ($)
              <input required type="number" min="0" value={formState.premium} onChange={(event) => update({ premium: Number(event.target.value) })} />
            </label>
            <label>
              Claims total ($)
              <input
                required
                type="number"
                min="0"
                value={formState.claimsTotal}
                onChange={(event) => update({ claimsTotal: Number(event.target.value) })}
              />
            </label>
          </FormSection>

          <FormSection title="Reimbursement Risk" columns={1}>
            <label className="risk-value-field">
              Value
              <input
                required
                type="number"
                min="0"
                max="1"
                step="0.01"
                value={formState.reimbursementRisk}
                onChange={(event) => update({ reimbursementRisk: Number(event.target.value) })}
              />
            </label>
            <label className="risk-slider-field" aria-label="Reimbursement risk">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={formState.reimbursementRisk}
                onChange={(event) => update({ reimbursementRisk: Number(event.target.value) })}
              />
              <span>
                <small>0.00</small>
                <small>1.00</small>
              </span>
            </label>
          </FormSection>

          <FormSection title="Compliance" columns={2}>
            <label>
              Missing documents
              <input
                required
                type="number"
                min="0"
                value={formState.missingDocuments}
                onChange={(event) => update({ missingDocuments: Number(event.target.value) })}
              />
            </label>
            <label>
              Expired documents
              <input
                required
                type="number"
                min="0"
                value={formState.expiredDocuments}
                onChange={(event) => update({ expiredDocuments: Number(event.target.value) })}
              />
            </label>
          </FormSection>

          <section className="policy-form-section">
            <header>
              <h3>Pending Reviews</h3>
              <button className="link-button" type="button" onClick={addReview}>
                + Add review
              </button>
            </header>
            <div className="review-editor-list">
              {formState.pendingReviews.map((review, index) => (
                <div className="review-editor-row" key={index}>
                  <label>
                    Type
                    <input required value={review.type} onChange={(event) => updateReview(index, { type: event.target.value })} />
                  </label>
                  <label>
                    Due date
                    <input required type="date" value={review.dueDate} onChange={(event) => updateReview(index, { dueDate: event.target.value })} />
                  </label>
                  <label>
                    Severity
                    <select value={review.severity} onChange={(event) => updateReview(index, { severity: event.target.value })}>
                      {REVIEW_SEVERITIES.map((severity) => (
                        <option key={severity} value={severity}>
                          {severity}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button className="icon-button" type="button" onClick={() => removeReview(index)} aria-label="Remove review">
                    ×
                  </button>
                </div>
              ))}
            </div>
          </section>

          {error && <p className="form-error">{error}</p>}
          <footer className="modal-actions policy-modal-actions">
            {onDelete ? (
              <button className="link-button danger-link" type="button" onClick={onDelete} disabled={isMutating}>
                Delete policy
              </button>
            ) : (
              <span />
            )}
            <span />
            <button className="button button-secondary" type="button" onClick={onClose} disabled={isMutating}>
              Cancel
            </button>
            <button className="button button-primary" type="submit" disabled={isMutating}>
              {isMutating ? "Saving..." : mode === "edit" ? "Save changes" : "Create policy"}
            </button>
          </footer>
        </form>
      </dialog>
    </div>
  );
}

function FormSection({
  title,
  columns = 3,
  children,
}: {
  title: string;
  columns?: 1 | 2 | 3;
  children: React.ReactNode;
}) {
  return (
    <section className="policy-form-section">
      <h3>{title}</h3>
      <div className={`policy-form-grid columns-${columns}`}>{children}</div>
    </section>
  );
}
