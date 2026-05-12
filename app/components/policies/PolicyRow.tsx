import { formatDate, formatMoney } from "../../lib/formatters";
import type { LoadState } from "../../lib/load-state";
import { getPolicyRisk, type PolicyDetail, type PolicySummary } from "../../lib/policies";
import { PolicyDetails } from "./PolicyDetails";
import { RiskBadge } from "./RiskBadge";
import { StatePanel } from "./StatePanel";

export function PolicyRow({
  policy,
  expanded,
  detailState,
  onOpen,
  onRetryDetail,
  onEdit,
}: {
  policy: PolicySummary;
  expanded: boolean;
  detailState: LoadState<PolicyDetail>;
  onOpen: () => void;
  onRetryDetail: () => void;
  onEdit: () => void;
}) {
  const risk = getPolicyRisk(policy);

  return (
    <>
      <button className={`policy-row policy-record ${expanded ? "expanded" : ""}`} type="button" onClick={onOpen}>
        <span aria-hidden="true">{expanded ? "⌄" : "›"}</span>
        <span>
          <strong>{policy.accountName}</strong>
          <small>{policy.policyNumber || policy.id}</small>
        </span>
        <span className="region-pill">{policy.region}</span>
        <span>{policy.facilities}</span>
        <span>{formatDate(policy.effectiveDate)}</span>
        <span>{formatMoney(policy.premium)}</span>
        <span>{formatMoney(policy.claimsTotal)}</span>
        <RiskBadge risk={risk} />
      </button>

      {expanded && (
        <div className="detail-panel">
          {detailState.status === "loading" && <div className="detail-loading">Loading policy details...</div>}
          {detailState.status === "error" && (
            <StatePanel
              tone="danger"
              title="Couldn't load policy details"
              message="Something went wrong, try again in a moment."
              error={detailState.error}
              actionLabel="Retry"
              onAction={onRetryDetail}
            />
          )}
          {detailState.status === "success" && <PolicyDetails policy={detailState.data} onEdit={onEdit} />}
        </div>
      )}
    </>
  );
}

