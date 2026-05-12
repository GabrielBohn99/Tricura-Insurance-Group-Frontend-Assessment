import type { LoadState } from "../../lib/load-state";
import type { PolicyDetail, PolicyListResult } from "../../lib/policies";
import { Pagination } from "./Pagination";
import { PolicyRow } from "./PolicyRow";
import { SkeletonRows } from "./SkeletonRows";
import { StatePanel } from "./StatePanel";

export function PolicyTable({
  listState,
  detailState,
  selectedId,
  hasFilters,
  page,
  pageSize,
  total,
  totalPages,
  onClearFilters,
  onCreatePolicy,
  onOpenPolicy,
  onRetryList,
  onRetryDetail,
  onEdit,
  onPageChange,
  onPageSizeChange,
}: {
  listState: LoadState<PolicyListResult>;
  detailState: LoadState<PolicyDetail>;
  selectedId: string | null;
  hasFilters: boolean;
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onClearFilters: () => void;
  onCreatePolicy: () => void;
  onOpenPolicy: (id: string) => void;
  onRetryList: () => void;
  onRetryDetail: () => void;
  onEdit: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}) {
  const policies = listState.data?.items ?? [];
  const isListLoading = listState.status === "loading" && !listState.data;

  return (
    <section className="table-shell">
      <header className="table-header">
        <h1>Policies</h1>
        <button className="button button-primary" type="button" onClick={onCreatePolicy}>
          + New Policy
        </button>
      </header>

      <div className="policy-table" role="table" aria-label="Policies">
        <PolicyTableHeader />
        {isListLoading && <SkeletonRows />}
        {listState.status === "error" && !listState.data && (
          <StatePanel
            tone="danger"
            title="Couldn't load policies"
            message="Something went wrong, try again in a moment."
            error={listState.error}
            actionLabel="Retry"
            onAction={onRetryList}
          />
        )}
        {listState.status !== "error" && !isListLoading && policies.length === 0 && (
          <StatePanel
            title="No policies match these filters"
            message={hasFilters ? "Try widening your search to see more results." : "Create a policy to start tracking the book."}
            actionLabel={hasFilters ? "Clear filters" : "+ Create new policy"}
            onAction={hasFilters ? onClearFilters : onCreatePolicy}
          />
        )}
        {!isListLoading &&
          policies.map((policy) => (
            <PolicyRow
              key={policy.id}
              policy={policy}
              expanded={selectedId === policy.id}
              onOpen={() => onOpenPolicy(policy.id)}
              detailState={selectedId === policy.id ? detailState : { status: "idle" }}
              onRetryDetail={onRetryDetail}
              onEdit={onEdit}
            />
          ))}
      </div>

      {listState.data && policies.length > 0 && (
        <Pagination
          page={page}
          pageSize={pageSize}
          total={total}
          totalPages={totalPages}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
        />
      )}
    </section>
  );
}

function PolicyTableHeader() {
  return (
    <div className="policy-row policy-head" role="row">
      <span />
      <span>Account Name</span>
      <span>Region</span>
      <span>Facilities</span>
      <span>Effective Date</span>
      <span>Premium</span>
      <span>Claims Total</span>
      <span>Risk</span>
    </div>
  );
}
