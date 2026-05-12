import { formatDate, formatMoney } from "../../lib/formatters";
import type { PolicyDetail } from "../../lib/policies";
import { RiskBadge } from "./RiskBadge";

export function PolicyDetails({ policy, onEdit }: { policy: PolicyDetail; onEdit: () => void }) {
  const risk = policy.financials.reimbursementRisk;
  const complianceItems = policy.compliance?.items ?? [];

  return (
    <div className="detail-grid">
      <section>
        <h3>Renewal & Account</h3>
        <dl className="metric-list">
          <div>
            <dt>Effective</dt>
            <dd>{formatDate(policy.effectiveDate)}</dd>
          </div>
          <div>
            <dt>Days to renewal</dt>
            <dd>{policy.renewal.daysUntilRenewal}</dd>
          </div>
          <div>
            <dt>Region</dt>
            <dd>{policy.region}</dd>
          </div>
          <div>
            <dt>Facilities</dt>
            <dd>{policy.facilities}</dd>
          </div>
        </dl>
      </section>
      <section>
        <h3>Financials</h3>
        <dl className="metric-list financials">
          <div>
            <dt>Premium</dt>
            <dd>{formatMoney(policy.financials.premium)}</dd>
          </div>
          <div>
            <dt>Claims</dt>
            <dd>{formatMoney(policy.financials.claimsTotal)}</dd>
          </div>
        </dl>
        <label className="risk-meter">
          <span>Reimbursement risk</span>
          <meter min="0" max="1" value={risk} />
          <RiskBadge risk={risk} />
        </label>
      </section>
      <section>
        <div className="section-title">
          <h3>
            Compliance · {policy.compliance?.missing ?? 0} missing · {policy.compliance?.expired ?? 0} expired
          </h3>
          <button className="link-button" type="button" onClick={onEdit}>
            Edit
          </button>
        </div>
        {complianceItems.length ? (
          <ul className="review-list">
            {complianceItems.map((item, index) => (
              <li key={`${item.name}-${index}`}>
                <span>
                  <strong>{item.name}</strong>
                  <small>{item.dueDate ? `Due ${formatDate(item.dueDate)}` : item.note || "No due date"}</small>
                </span>
                {item.severity && <em className={`severity ${item.severity.toLowerCase()}`}>{item.severity}</em>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">No compliance exceptions returned.</p>
        )}
      </section>
    </div>
  );
}
