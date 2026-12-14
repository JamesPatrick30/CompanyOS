import { Building2, SearchX } from "lucide-react";

type Props = {
  hasFilters: boolean;
  query: string;
  onCreate: () => void;
  onClear: () => void;
};

export function DepartmentEmptyState({
  hasFilters,
  query,
  onCreate,
  onClear,
}: Props) {
  const Icon = hasFilters ? SearchX : Building2;
  const term = query.trim();

  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-[var(--border)] px-6 py-20 text-center">
      <div className="grid size-14 place-items-center rounded-2xl bg-[var(--muted)] text-[var(--muted-foreground)]">
        <Icon className="size-6" aria-hidden />
      </div>

      <h2 className="mt-5 text-lg font-semibold tracking-tight text-[var(--foreground)]">
        {hasFilters
          ? term
            ? `No departments match “${term}”`
            : "No departments in this view"
          : "No departments yet"}
      </h2>
      <p className="mt-1.5 max-w-sm text-sm text-[var(--muted-foreground)]">
        {hasFilters
          ? "Check the spelling, or clear the search and filter."
          : "Create your first department to start organizing managers, leads and members."}
      </p>

      <button
        onClick={hasFilters ? onClear : onCreate}
        className="mt-6 h-11 rounded-xl bg-[var(--primary)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] motion-reduce:transition-none"
      >
        {hasFilters ? "Clear search and filter" : "Create department"}
      </button>
    </div>
  );
}
