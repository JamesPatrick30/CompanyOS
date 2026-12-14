import { Plus } from "lucide-react";

type Props = {
  counts: { all: number; active: number; inactive: number };
  loading: boolean;
  onCreate: () => void;
};

export function DepartmentHeader({ counts, loading, onCreate }: Props) {
  const ratio = counts.all === 0 ? 0 : counts.active / counts.all;

  return (
    <header className="space-y-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
            Departments
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-[var(--muted-foreground)]">
            The structure behind your organization. Managers, leads and members
            are assigned through departments.
          </p>
        </div>

        <button
          onClick={onCreate}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-5 text-sm font-semibold text-white shadow-[var(--shadow-md)] transition-colors hover:bg-[var(--primary-hover)] motion-reduce:transition-none"
        >
          <Plus className="size-4" aria-hidden />
          New department
        </button>
      </div>

      {!loading && counts.all > 0 && (
        <div className="max-w-sm space-y-2">
          <div className="flex items-baseline justify-between text-sm">
            <p className="text-[var(--foreground)]">
              <span className="font-semibold tabular-nums">
                {counts.active}
              </span>
              <span className="text-[var(--muted-foreground)]">
                {" "}
                of {counts.all} active
              </span>
            </p>
            {counts.inactive > 0 && (
              <p className="tabular-nums text-[var(--muted-foreground)]">
                {counts.inactive} inactive
              </p>
            )}
          </div>

          <div
            role="img"
            aria-label={`${counts.active} of ${counts.all} departments are active`}
            className="h-1.5 overflow-hidden rounded-full bg-[var(--muted)]"
          >
            <div
              className="h-full origin-left rounded-full bg-[var(--primary)] transition-transform duration-500 ease-out motion-reduce:transition-none"
              style={{ transform: `scaleX(${ratio})` }}
            />
          </div>
        </div>
      )}
    </header>
  );
}
