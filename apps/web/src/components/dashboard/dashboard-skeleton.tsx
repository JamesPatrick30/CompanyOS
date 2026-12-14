function Skeleton({ className = "" }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-lg bg-[var(--muted)] ${className}`}
    />
  );
}

const TABLE_GRID =
  "md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_2rem]";

const COLUMNS = ["Member", "Department", "Role", "Status", "Joined"];

export default function MembershipSkeleton() {
  return (
    <main
      role="status"
      aria-busy="true"
      className="mx-auto w-full max-w-7xl space-y-8 p-6 lg:p-10"
    >
      <span className="sr-only">Loading members…</span>

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-3">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>

        <Skeleton className="h-10 w-36 rounded-xl" />
      </div>

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-9 w-9 rounded-xl" />
            </div>

            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </section>

      {/* Members Table */}
      <section className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--card)]">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:justify-between">
          <Skeleton className="h-6 w-36" />

          <div className="flex gap-3">
            <Skeleton className="h-10 w-full rounded-xl sm:w-64" />
            <Skeleton className="h-10 w-24 shrink-0 rounded-xl" />
          </div>
        </div>

        {/* Column headers */}
        <div
          aria-hidden="true"
          className={`hidden gap-4 border-y border-[var(--border)] px-6 py-3 text-xs font-medium text-[var(--muted-foreground)] md:grid ${TABLE_GRID}`}
        >
          {COLUMNS.map((column) => (
            <div key={column}>{column}</div>
          ))}
          <div />
        </div>

        {/* Rows */}
        <div className="divide-y divide-[var(--border)] border-t border-[var(--border)] md:border-t-0">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className={`grid gap-3 px-6 py-4 md:items-center md:gap-4 ${TABLE_GRID}`}
            >
              {/* Member */}
              <div className="flex min-w-0 items-center gap-4">
                <Skeleton className="h-10 w-10 shrink-0 rounded-full" />

                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-36 max-w-full" />
                  <Skeleton className="h-3 w-48 max-w-full" />
                </div>
              </div>

              {/* Mobile: one wrapping row. md+: table columns. */}
              <div className="flex flex-wrap items-center gap-3 pl-14 md:contents md:pl-0">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-4 w-20" />
              </div>

              {/* Row action */}
              <Skeleton className="hidden h-8 w-8 rounded-lg md:block" />
            </div>
          ))}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-[var(--border)] p-6">
          <Skeleton className="h-4 w-36" />

          <div className="flex gap-2">
            <Skeleton className="h-9 w-20 rounded-xl" />
            <Skeleton className="h-9 w-20 rounded-xl" />
          </div>
        </div>
      </section>
    </main>
  );
}
