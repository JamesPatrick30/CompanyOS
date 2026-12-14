"use client";

import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  CreateDepartmentDto,
  ChangeDepartmentNameDto,
  GetDepartmentResponse,
} from "@repo/types";

import {
  createDepartment,
  getDepartment,
  renameDepartment,
  setDepartmentStatus,
} from "@/api/department/department.client";

import { DepartmentHeader } from "@/components/department/department-header";
import {
  DepartmentToolbar,
  type StatusFilter,
} from "@/components/department/department-toolbar";
import { DepartmentGrid } from "@/components/department/department-grid";
import { DepartmentFormDialog } from "@/components/department/department-form-dialog";
import { DepartmentStatusDialog } from "@/components/department/department-status-dialog";
import { DepartmentEmptyState } from "@/components/department/department-empty-state";
import { Toast, useToast } from "@/components/department/department-toast";

type Department = GetDepartmentResponse;
type DialogMode = "create" | "rename";

export default function DepartmentOwnerPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [filter, setFilter] = useState<StatusFilter>("all");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState<DialogMode>("create");
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [selected, setSelected] = useState<Department | null>(null);

  const [statusTarget, setStatusTarget] = useState<Department | null>(null);
  const [pendingIds, setPendingIds] = useState<ReadonlySet<Department["id"]>>(
    new Set(),
  );

  const { toast, notify, dismiss } = useToast();

  const fetchDepartments = useCallback(async () => {
    setLoadError(null);

    try {
      setDepartments(await getDepartment());
    } catch (err) {
      console.error("Failed to fetch departments:", err);
      setLoadError(
        "Unable to load departments. Check your connection and retry.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDepartments();
  }, [fetchDepartments]);

  const counts = useMemo(() => {
    const active = departments.filter((d) => d.isActive).length;
    return {
      all: departments.length,
      active,
      inactive: departments.length - active,
    };
  }, [departments]);

  // Active first, then A–Z, so the list stays stable while toggling.
  const visible = useMemo(() => {
    const term = deferredQuery.trim().toLowerCase();

    return departments
      .filter((d) => {
        if (filter === "active" && !d.isActive) return false;
        if (filter === "inactive" && d.isActive) return false;
        return term === "" || d.name.toLowerCase().includes(term);
      })
      .sort(
        (a, b) =>
          Number(b.isActive) - Number(a.isActive) ||
          a.name.localeCompare(b.name),
      );
  }, [departments, deferredQuery, filter]);

  const hasFilters = query.trim() !== "" || filter !== "all";

  const clearFilters = () => {
    setQuery("");
    setFilter("all");
  };

  const existingNames = useMemo(
    () =>
      departments
        .filter((d) => d.id !== selected?.id)
        .map((d) => d.name.trim().toLowerCase()),
    [departments, selected],
  );

  const openCreateDialog = () => {
    setSelected(null);
    setDialogMode("create");
    setDialogError(null);
    setDialogOpen(true);
  };

  const openRenameDialog = (department: Department) => {
    setSelected(department);
    setDialogMode("rename");
    setDialogError(null);
    setDialogOpen(true);
  };

  const closeDialog = useCallback(() => {
    if (submitting) return;
    setDialogOpen(false);
  }, [submitting]);

  const handleSubmit = async (name: string) => {
    setSubmitting(true);
    setDialogError(null);

    try {
      if (dialogMode === "create") {
        const payload: CreateDepartmentDto = { name };
        await createDepartment(payload);
      } else {
        if (!selected) return;

        const payload: ChangeDepartmentNameDto = {
          departmentId: selected.id,
          newName: name,
        };
        await renameDepartment(payload);
      }

      await fetchDepartments();
      setDialogOpen(false);
      notify(
        dialogMode === "create" ? `${name} created.` : `Renamed to ${name}.`,
      );
    } catch (err) {
      console.error("Department operation failed:", err);
      setDialogError(
        dialogMode === "create"
          ? "Couldn’t create the department. Check your connection and try again."
          : "Couldn’t rename the department. Check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Optimistic: the switch flips immediately and rolls back if the API fails.
  const applyStatus = async (department: Department, isActive: boolean) => {
    const patch = (value: boolean) =>
      setDepartments((prev) =>
        prev.map((d) =>
          d.id === department.id ? { ...d, isActive: value } : d,
        ),
      );

    setPendingIds((prev) => new Set(prev).add(department.id));
    patch(isActive);

    try {
      await setDepartmentStatus({ departmentId: department.id, isActive });
      notify(`${department.name} ${isActive ? "activated" : "deactivated"}.`);
    } catch (err) {
      console.error("Department status change failed:", err);
      patch(!isActive);
      notify(
        `Couldn’t ${isActive ? "activate" : "deactivate"} ${department.name}. Try again.`,
        "error",
      );
    } finally {
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(department.id);
        return next;
      });
    }
  };

  // Deactivating asks first; activating is reversible, so it's instant.
  const handleToggle = (department: Department) => {
    if (department.isActive) setStatusTarget(department);
    else void applyStatus(department, true);
  };

  const confirmDeactivate = () => {
    if (!statusTarget) return;
    const target = statusTarget;
    setStatusTarget(null);
    void applyStatus(target, false);
  };

  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 p-4 sm:p-6 lg:p-10">
      <DepartmentHeader
        counts={counts}
        loading={loading}
        onCreate={openCreateDialog}
      />

      {loadError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-xl border border-[var(--destructive)] bg-[var(--destructive-background)] p-4 text-sm text-[var(--destructive)]"
        >
          <span>{loadError}</span>
          <button
            onClick={() => void fetchDepartments()}
            className="h-11 shrink-0 rounded-lg px-3 font-semibold underline underline-offset-4"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && departments.length > 0 && (
        <DepartmentToolbar
          query={query}
          onQueryChange={setQuery}
          filter={filter}
          onFilterChange={setFilter}
          counts={{
            all: counts.all,
            active: counts.active,
            inactive: counts.inactive,
          }}
        />
      )}

      <p className="sr-only" aria-live="polite">
        {!loading &&
          `${visible.length} of ${departments.length} departments shown`}
      </p>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy>
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="flex h-[236px] animate-pulse flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5"
            >
              <div className="flex justify-between">
                <div className="size-12 rounded-xl bg-[var(--muted)]" />
                <div className="h-6 w-10 rounded-full bg-[var(--muted)]" />
              </div>
              <div className="space-y-2">
                <div className="h-5 w-2/3 rounded bg-[var(--muted)]" />
                <div className="h-4 w-1/4 rounded bg-[var(--muted)]" />
              </div>
              <div className="h-11 rounded-xl bg-[var(--muted)]" />
            </div>
          ))}
        </div>
      ) : visible.length === 0 ? (
        !loadError && (
          <DepartmentEmptyState
            hasFilters={hasFilters && departments.length > 0}
            query={query}
            onCreate={openCreateDialog}
            onClear={clearFilters}
          />
        )
      ) : (
        <DepartmentGrid
          departments={visible}
          query={deferredQuery}
          pendingIds={pendingIds}
          onRename={openRenameDialog}
          onToggleStatus={handleToggle}
        />
      )}

      <DepartmentFormDialog
        open={dialogOpen}
        mode={dialogMode}
        initialName={selected?.name ?? ""}
        existingNames={existingNames}
        submitting={submitting}
        serverError={dialogError}
        onClose={closeDialog}
        onSubmit={handleSubmit}
      />

      <DepartmentStatusDialog
        department={statusTarget}
        onClose={() => setStatusTarget(null)}
        onConfirm={confirmDeactivate}
      />

      <Toast toast={toast} onDismiss={dismiss} />
    </main>
  );
}
