import { toDateInput } from "./formatters";
import { getPolicyRisk, type PendingReview, type PolicyDetail, type PolicyPayload, type PolicySummary } from "./policies";

export type PolicyFormState = PolicyPayload;

export function daysUntil(dateValue: string) {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 0;
  return Math.max(0, Math.ceil((date.getTime() - Date.now()) / 86_400_000));
}

export function emptyPolicyForm(): PolicyFormState {
  const effectiveDate = new Date().toISOString().slice(0, 10);

  return {
    accountName: "",
    region: "Northeast",
    facilities: 1,
    effectiveDate,
    daysUntilRenewal: daysUntil(effectiveDate),
    premium: 0,
    claimsTotal: 0,
    reimbursementRisk: 0.2,
    missingDocuments: 0,
    expiredDocuments: 0,
    pendingReviews: [],
  };
}

export function policyToFormState(policy: PolicySummary | PolicyDetail): PolicyFormState {
  const effectiveDate = toDateInput(policy.effectiveDate);
  const detail = "renewal" in policy ? policy : undefined;

  return {
    accountName: policy.accountName,
    region: policy.region,
    facilities: policy.facilities,
    effectiveDate,
    daysUntilRenewal: detail?.renewal.daysUntilRenewal ?? daysUntil(effectiveDate),
    premium: policy.financials?.premium ?? policy.premium,
    claimsTotal: policy.financials?.claimsTotal ?? policy.claimsTotal,
    reimbursementRisk: getPolicyRisk(policy),
    missingDocuments: detail?.compliance?.missing ?? 0,
    expiredDocuments: detail?.compliance?.expired ?? 0,
    pendingReviews: normalizePendingReviews(detail?.pendingReviews ?? detail?.compliance?.pendingReviews ?? []),
  };
}

function normalizePendingReviews(reviews: PendingReview[]) {
  return reviews.map((review) => ({
    type: review.type || review.title || "License",
    dueDate: toDateInput(review.dueDate),
    severity: review.severity || review.status || "medium",
  }));
}
