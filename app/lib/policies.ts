export type RiskLevel = "High" | "Medium" | "Low";

export type PolicySummary = {
  id: string;
  policyNumber?: string;
  accountName: string;
  region: string;
  facilities: number;
  effectiveDate: string;
  premium: number;
  claimsTotal: number;
  financials?: {
    premium?: number;
    claimsTotal?: number;
    reimbursementRisk?: number;
  };
};

export type ComplianceItem = {
  name: string;
  status?: string;
  dueDate?: string;
  severity?: string;
  note?: string;
};

export type PendingReview = {
  id?: string;
  title?: string;
  type?: string;
  owner?: string;
  dueDate?: string;
  status?: string;
  severity?: string;
};

export type PolicyDetail = PolicySummary & {
  renewal: {
    effectiveDate: string;
    daysUntilRenewal: number;
  };
  financials: {
    premium: number;
    claimsTotal: number;
    reimbursementRisk: number;
    deductible?: number;
    projectedLossRatio?: number;
  };
  compliance?: {
    missing?: number;
    expired?: number;
    items?: ComplianceItem[];
    pendingReviews?: PendingReview[];
  };
  pendingReviews?: PendingReview[];
  notes?: string;
};

export type PolicyPayload = {
  accountName: string;
  region: string;
  facilities: number;
  effectiveDate: string;
  daysUntilRenewal: number;
  premium: number;
  claimsTotal: number;
  reimbursementRisk: number;
  missingDocuments: number;
  expiredDocuments: number;
  pendingReviews: PendingReview[];
};

export type PolicyFilters = {
  search: string;
  regions: string[];
  effectiveFrom: string;
  effectiveTo: string;
  premiumMin: string;
  premiumMax: string;
  claimsMin: string;
  claimsMax: string;
  riskMin: string;
  riskMax: string;
};

export type PolicyListResult = {
  items: PolicySummary[];
  total: number;
  page: number;
  pageSize: number;
};

const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL ?? "http://localhost:4000";

function daysUntil(dateValue: string) {
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return 0;
  return Math.ceil((date.getTime() - Date.now()) / 86_400_000);
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`${response.status} ${text || response.statusText}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

function getArrayPayload(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];

  const record = payload as Record<string, unknown>;
  const candidates = [record.items, record.data, record.results, record.policies];
  return candidates.find(Array.isArray) as unknown[] | undefined ?? [];
}

function getNumber(value: unknown, fallback = 0) {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const parsed = Number(value.replace(/[$,]/g, ""));
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

function getString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function normalizeSummary(raw: unknown): PolicySummary {
  const item = raw as Record<string, unknown>;
  const account = (item.account ?? {}) as Record<string, unknown>;
  const renewal = (item.renewal ?? {}) as Record<string, unknown>;
  const financials = (item.financials ?? {}) as Record<string, unknown>;
  const id = getString(item.id, getString(item.policyId, getString(item.policyNumber)));

  return {
    id,
    policyNumber: getString(item.policyNumber, getString(item.number, id)),
    accountName: getString(item.accountName, getString(account.name, getString(item.name, "Untitled account"))),
    region: getString(item.region, getString(account.region, "Unassigned")),
    facilities: getNumber(item.facilities, getNumber(item.facilityCount, getNumber(account.facilityCount))),
    effectiveDate: getString(item.effectiveDate, getString(renewal.effectiveDate, getString(item.effective_date))),
    premium: getNumber(item.premium, getNumber(financials.premium)),
    claimsTotal: getNumber(item.claimsTotal, getNumber(financials.claimsTotal)),
    financials: {
      premium: getNumber(financials.premium, getNumber(item.premium)),
      claimsTotal: getNumber(financials.claimsTotal, getNumber(item.claimsTotal)),
      reimbursementRisk: getNumber(financials.reimbursementRisk, getNumber(item.reimbursementRisk)),
    },
  };
}

function normalizeDetail(raw: unknown): PolicyDetail {
  const item = raw as Record<string, unknown>;
  const summary = normalizeSummary(raw);
  const renewal = (item.renewal ?? {}) as Record<string, unknown>;
  const financials = (item.financials ?? {}) as Record<string, unknown>;
  const compliance = (item.compliance ?? {}) as Record<string, unknown>;
  const pendingReviews = getArrayPayload(compliance.pendingReviews ?? item.pendingReviews ?? item.reviews).map((entry) => {
    const record = entry as Record<string, unknown>;
    const type = getString(record.type, getString(record.title, getString(record.name, "Review")));
    const severity = getString(record.severity);

    return {
      id: getString(record.id),
      title: type,
      type,
      owner: getString(record.owner),
      dueDate: getString(record.dueDate, getString(record.due_date)),
      status: getString(record.status, severity),
      severity,
    };
  });

  return {
    ...summary,
    renewal: {
      effectiveDate: getString(renewal.effectiveDate, summary.effectiveDate),
      daysUntilRenewal: getNumber(renewal.daysUntilRenewal, daysUntil(summary.effectiveDate)),
    },
    financials: {
      premium: getNumber(financials.premium, summary.premium),
      claimsTotal: getNumber(financials.claimsTotal, summary.claimsTotal),
      reimbursementRisk: getNumber(financials.reimbursementRisk, getNumber(item.reimbursementRisk)),
      deductible: financials.deductible == null ? undefined : getNumber(financials.deductible),
      projectedLossRatio:
        financials.projectedLossRatio == null ? undefined : getNumber(financials.projectedLossRatio),
    },
    compliance: {
      missing: getNumber(compliance.missingDocuments, getNumber(compliance.missing)),
      expired: getNumber(compliance.expiredDocuments, getNumber(compliance.expired)),
      items: pendingReviews.map((entry) => ({
        name: entry.type || entry.title || "Review",
        status: entry.status,
        dueDate: entry.dueDate,
        severity: entry.severity,
      })),
      pendingReviews,
    },
    pendingReviews:
      pendingReviews.length > 0
        ? pendingReviews
        : getArrayPayload(item.pendingReviews ?? item.reviews).map((entry) => {
        const record = entry as Record<string, unknown>;
        return {
          id: getString(record.id),
          title: getString(record.title, getString(record.name, "Review")),
          type: getString(record.type),
          owner: getString(record.owner),
          dueDate: getString(record.dueDate, getString(record.due_date)),
          status: getString(record.status),
          severity: getString(record.severity),
        };
      }),
    notes: getString(item.notes),
  };
}

function withQuery(path: string, params: Record<string, string | number | string[] | undefined>) {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value == null || value === "" || (Array.isArray(value) && value.length === 0)) continue;
    if (Array.isArray(value)) {
      query.set(key, value.join(","));
    } else {
      query.set(key, String(value));
    }
  }

  const queryString = query.toString();
  return queryString ? `${path}?${queryString}` : path;
}

function toApiPayload(payload: PolicyPayload) {
  return {
    account: {
      name: payload.accountName,
      region: payload.region,
      facilityCount: payload.facilities,
    },
    renewal: {
      effectiveDate: payload.effectiveDate,
      daysUntilRenewal: payload.daysUntilRenewal,
    },
    compliance: {
      missingDocuments: payload.missingDocuments,
      expiredDocuments: payload.expiredDocuments,
      pendingReviews: payload.pendingReviews.map((review) => ({
        type: review.type || review.title || "License",
        dueDate: review.dueDate || payload.effectiveDate,
        severity: review.severity || "medium",
      })),
    },
    financials: {
      premium: payload.premium,
      claimsTotal: payload.claimsTotal,
      reimbursementRisk: payload.reimbursementRisk,
    },
  };
}

export function getRiskLevel(risk = 0): RiskLevel {
  if (risk >= 0.7) return "High";
  if (risk >= 0.4) return "Medium";
  return "Low";
}

export function getPolicyRisk(policy: Pick<PolicySummary, "financials">) {
  return policy.financials?.reimbursementRisk ?? 0;
}

export async function listPolicies(
  filters: PolicyFilters,
  page: number,
  pageSize: number,
): Promise<PolicyListResult> {
  const payload = await request<unknown>(
    withQuery("/policies", {
      page,
      limit: pageSize,
      search: filters.search,
      region: filters.regions[0],
      effectiveDateFrom: filters.effectiveFrom,
      effectiveDateTo: filters.effectiveTo,
      premiumMin: filters.premiumMin,
      premiumMax: filters.premiumMax,
      claimsTotalMin: filters.claimsMin,
      claimsTotalMax: filters.claimsMax,
      reimbursementRiskMin: filters.riskMin,
      reimbursementRiskMax: filters.riskMax,
    }),
  );

  const record = payload as Record<string, unknown>;
  const pagination = (record?.pagination ?? {}) as Record<string, unknown>;
  const items = getArrayPayload(payload).map(normalizeSummary);

  return {
    items,
    total: getNumber(pagination.total, getNumber(record?.total, getNumber(record?.totalCount, items.length))),
    page: getNumber(pagination.page, getNumber(record?.page, page)),
    pageSize: getNumber(pagination.limit, getNumber(record?.pageSize, getNumber(record?.limit, pageSize))),
  };
}

export async function getPolicy(id: string): Promise<PolicyDetail> {
  return normalizeDetail(await request<unknown>(`/policies/${encodeURIComponent(id)}`));
}

export async function createPolicy(payload: PolicyPayload) {
  return normalizeDetail(
    await request<unknown>("/policies", {
      method: "POST",
      body: JSON.stringify(toApiPayload(payload)),
    }),
  );
}

export async function updatePolicy(id: string, payload: PolicyPayload) {
  return normalizeDetail(
    await request<unknown>(`/policies/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(toApiPayload(payload)),
    }),
  );
}

export async function deletePolicy(id: string) {
  await request<void>(`/policies/${encodeURIComponent(id)}`, { method: "DELETE" });
}
