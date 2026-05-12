import { formatDate, formatMoney } from "./formatters";
import type { PolicyFilters } from "./policies";

export const FILTER_PARAM_KEYS = ["q", "regions", "from", "to", "premiumMin", "premiumMax", "claimsMin", "claimsMax", "riskMin", "riskMax"];

const keysByChipKind: Record<string, string[]> = {
  regions: ["regions"],
  effective: ["from", "to"],
  premium: ["premiumMin", "premiumMax"],
  claims: ["claimsMin", "claimsMax"],
  risk: ["riskMin", "riskMax"],
};

export function getFilters(searchParams: URLSearchParams): PolicyFilters {
  return {
    search: searchParams.get("q") ?? "",
    regions: searchParams.get("regions")?.split(",").filter(Boolean) ?? [],
    effectiveFrom: searchParams.get("from") ?? "",
    effectiveTo: searchParams.get("to") ?? "",
    premiumMin: searchParams.get("premiumMin") ?? "",
    premiumMax: searchParams.get("premiumMax") ?? "",
    claimsMin: searchParams.get("claimsMin") ?? "",
    claimsMax: searchParams.get("claimsMax") ?? "",
    riskMin: searchParams.get("riskMin") ?? "",
    riskMax: searchParams.get("riskMax") ?? "",
  };
}

export function setParam(params: URLSearchParams, key: string, value?: string | number | string[]) {
  if (Array.isArray(value)) {
    value.length ? params.set(key, value.join(",")) : params.delete(key);
    return;
  }

  if (value == null || value === "") {
    params.delete(key);
  } else {
    params.set(key, String(value));
  }
}

export function countFilters(filters: PolicyFilters) {
  return [
    filters.regions.length,
    filters.effectiveFrom || filters.effectiveTo,
    filters.premiumMin || filters.premiumMax,
    filters.claimsMin || filters.claimsMax,
    filters.riskMin || filters.riskMax,
  ].filter(Boolean).length;
}

export function hasActiveFilters(filters: PolicyFilters) {
  return countFilters(filters) > 0 || Boolean(filters.search);
}

export function getFilterChips(filters: PolicyFilters) {
  const chips: Array<[string, string]> = [];
  if (filters.regions.length) chips.push(["regions", `Region: ${filters.regions.join(", ")}`]);
  if (filters.riskMin || filters.riskMax) chips.push(["risk", `Risk: ${filters.riskMin || "0"} - ${filters.riskMax || "1"}`]);
  if (filters.effectiveFrom || filters.effectiveTo) {
    chips.push(["effective", `Effective: ${formatDate(filters.effectiveFrom)} - ${formatDate(filters.effectiveTo)}`]);
  }
  if (filters.premiumMin || filters.premiumMax) {
    chips.push(["premium", `Premium: ${formatMoney(Number(filters.premiumMin || 0))} - ${formatMoney(Number(filters.premiumMax || 0))}`]);
  }
  if (filters.claimsMin || filters.claimsMax) {
    chips.push(["claims", `Claims: ${formatMoney(Number(filters.claimsMin || 0))} - ${formatMoney(Number(filters.claimsMax || 0))}`]);
  }
  return chips;
}

export function clearFilterParams(params: URLSearchParams) {
  FILTER_PARAM_KEYS.forEach((key) => params.delete(key));
  params.set("page", "1");
}

export function removeFilterChip(params: URLSearchParams, kind: string) {
  keysByChipKind[kind]?.forEach((key) => params.delete(key));
  params.set("page", "1");
}

export function writeFilters(params: URLSearchParams, filters: PolicyFilters) {
  setParam(params, "regions", filters.regions);
  setParam(params, "from", filters.effectiveFrom);
  setParam(params, "to", filters.effectiveTo);
  setParam(params, "premiumMin", filters.premiumMin);
  setParam(params, "premiumMax", filters.premiumMax);
  setParam(params, "claimsMin", filters.claimsMin);
  setParam(params, "claimsMax", filters.claimsMax);
  setParam(params, "riskMin", filters.riskMin);
  setParam(params, "riskMax", filters.riskMax);
  params.set("page", "1");
  params.delete("modal");
}

