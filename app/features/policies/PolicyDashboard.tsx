import type React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { FilterDialog } from "../../components/policies/FilterDialog";
import { PolicyDialog } from "../../components/policies/PolicyDialog";
import { PolicyTable } from "../../components/policies/PolicyTable";
import { PolicyToolbar, writeSearchParam } from "../../components/policies/PolicyToolbar";
import type { LoadState } from "../../lib/load-state";
import { DEFAULT_PAGE_SIZE } from "../../lib/policy-constants";
import { emptyPolicyForm, policyToFormState, type PolicyFormState } from "../../lib/policy-form";
import {
  clearFilterParams,
  getFilters,
  hasActiveFilters,
  removeFilterChip,
  writeFilters,
} from "../../lib/policy-url-state";
import {
  createPolicy,
  deletePolicy,
  getPolicy,
  listPolicies,
  updatePolicy,
  type PolicyDetail,
  type PolicyListResult,
} from "../../lib/policies";

export function PolicyDashboard() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => getFilters(searchParams), [searchParams]);
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const pageSize = Math.max(5, Number(searchParams.get("pageSize") ?? DEFAULT_PAGE_SIZE));
  const selectedId = searchParams.get("policy");
  const modalMode = searchParams.get("modal");

  const [listState, setListState] = useState<LoadState<PolicyListResult>>({ status: "idle" });
  const [detailState, setDetailState] = useState<LoadState<PolicyDetail>>({ status: "idle" });
  const [filterDraft, setFilterDraft] = useState(filters);
  const [formState, setFormState] = useState<PolicyFormState>(emptyPolicyForm);
  const [mutationError, setMutationError] = useState("");
  const [isMutating, setIsMutating] = useState(false);

  const updateParams = useCallback(
    (updater: (params: URLSearchParams) => void) => {
      setSearchParams((current) => {
        const next = new URLSearchParams(current);
        updater(next);
        return next;
      });
    },
    [setSearchParams],
  );

  const loadPolicies = useCallback(() => {
    setListState((current) => ({ status: "loading", data: current.data }));
    listPolicies(filters, page, pageSize)
      .then((data) => setListState({ status: "success", data }))
      .catch((error: Error) => setListState((current) => ({ status: "error", data: current.data, error })));
  }, [filters, page, pageSize]);

  const loadSelectedPolicy = useCallback(() => {
    if (!selectedId) return;
    getPolicy(selectedId)
      .then((data) => setDetailState({ status: "success", data }))
      .catch((error: Error) => setDetailState((current) => ({ status: "error", data: current.data, error })));
  }, [selectedId]);

  useEffect(() => {
    loadPolicies();
  }, [loadPolicies]);

  useEffect(() => {
    setFilterDraft(filters);
  }, [filters]);

  useEffect(() => {
    if (!selectedId) {
      setDetailState({ status: "idle" });
      return;
    }

    setDetailState((current) => ({ status: "loading", data: current.data?.id === selectedId ? current.data : undefined }));
    loadSelectedPolicy();
  }, [loadSelectedPolicy, selectedId]);

  useEffect(() => {
    if (modalMode === "new") {
      setFormState(emptyPolicyForm());
      setMutationError("");
      return;
    }

    if (modalMode === "edit") {
      const policy = detailState.data ?? listState.data?.items.find((item) => item.id === selectedId);
      if (policy) setFormState(policyToFormState(policy));
      setMutationError("");
    }
  }, [modalMode, detailState.data, listState.data, selectedId]);

  const total = listState.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasFilters = hasActiveFilters(filters);

  function clearFilters() {
    updateParams(clearFilterParams);
  }

  function openModal(mode: "filters" | "new" | "edit") {
    updateParams((params) => params.set("modal", mode));
  }

  function closeModal() {
    updateParams((params) => params.delete("modal"));
  }

  function openPolicy(id: string) {
    updateParams((params) => {
      selectedId === id ? params.delete("policy") : params.set("policy", id);
      params.delete("modal");
    });
  }

  function setPage(nextPage: number) {
    updateParams((params) => params.set("page", String(nextPage)));
  }

  function setPageSize(nextPageSize: number) {
    updateParams((params) => {
      params.set("pageSize", String(nextPageSize));
      params.set("page", "1");
    });
  }

  async function submitPolicy(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMutationError("");
    setIsMutating(true);

    try {
      const saved = modalMode === "edit" && selectedId ? await updatePolicy(selectedId, formState) : await createPolicy(formState);

      setDetailState({ status: "success", data: saved });
      updateParams((params) => {
        params.set("policy", saved.id);
        params.delete("modal");
      });
      loadPolicies();
    } catch (error) {
      setMutationError(error instanceof Error ? error.message : "Policy could not be saved.");
    } finally {
      setIsMutating(false);
    }
  }

  async function handleDelete() {
    if (!selectedId || !window.confirm("Delete this policy? This action cannot be undone.")) return;
    setMutationError("");
    setIsMutating(true);

    try {
      await deletePolicy(selectedId);
      updateParams((params) => {
        params.delete("policy");
        params.delete("modal");
      });
      loadPolicies();
    } catch (error) {
      setMutationError(error instanceof Error ? error.message : "Policy could not be deleted.");
    } finally {
      setIsMutating(false);
    }
  }

  return (
    <main className="dashboard">
      <PolicyToolbar
        filters={filters}
        hasFilters={hasFilters}
        onClearFilters={clearFilters}
        onOpenFilters={() => openModal("filters")}
        onRemoveChip={(kind) => updateParams((params) => removeFilterChip(params, kind))}
        onSearch={(value) => updateParams((params) => writeSearchParam(params, value))}
      />

      <PolicyTable
        listState={listState}
        detailState={detailState}
        selectedId={selectedId}
        hasFilters={hasFilters}
        page={page}
        pageSize={pageSize}
        total={total}
        totalPages={totalPages}
        onClearFilters={clearFilters}
        onCreatePolicy={() => openModal("new")}
        onOpenPolicy={openPolicy}
        onRetryList={loadPolicies}
        onRetryDetail={loadSelectedPolicy}
        onEdit={() => openModal("edit")}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
      />

      {modalMode === "filters" && (
        <FilterDialog
          draft={filterDraft}
          onChange={setFilterDraft}
          onClose={closeModal}
          onReset={() => setFilterDraft(getFilters(new URLSearchParams()))}
          onApply={() => updateParams((params) => writeFilters(params, filterDraft))}
        />
      )}

      {(modalMode === "new" || modalMode === "edit") && (
        <PolicyDialog
          mode={modalMode}
          policyId={selectedId}
          formState={formState}
          onChange={setFormState}
          onClose={closeModal}
          onSubmit={submitPolicy}
          onDelete={modalMode === "edit" ? handleDelete : undefined}
          isMutating={isMutating}
          error={mutationError}
        />
      )}
    </main>
  );
}
