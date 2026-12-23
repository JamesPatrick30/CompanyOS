
function Skeleton({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      className={`animate-pulse rounded-md bg-muted ${className}`}
      aria-hidden="true"
    />
  );
}

function SidebarSkeleton() {
  return (
    <aside className="hidden w-64 shrink-0 border-r bg-white p-5 md:flex md:flex-col">
      <Skeleton className="mb-10 h-8 w-36" />

      <div className="space-y-3">
        <Skeleton className="h-3 w-20 mb-5" />
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-full" />
        ))}
      </div>

      <div className="mt-8 space-y-3">
        <Skeleton className="h-3 w-24 mb-5" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-full" />
        ))}
      </div>

      <div className="mt-auto border-t pt-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-2 w-16" />
          </div>
        </div>
      </div>
    </aside>
  );
}

function HeaderSkeleton() {
  return (
    <header className="flex h-16 items-center justify-between border-b bg-white px-6">
      <div className="flex items-center gap-3">
        <Skeleton className="h-5 w-5 md:hidden" />
        <Skeleton className="h-4 w-28" />
        <Skeleton className="hidden h-4 w-24 sm:block" />
      </div>

      <div className="flex items-center gap-3">
        <Skeleton className="hidden h-9 w-48 sm:block" />
        <Skeleton className="h-9 w-9 rounded-full" />
        <Skeleton className="h-9 w-9 rounded-full" />
      </div>
    </header>
  );
}

function DashboardContentSkeleton() {
  return (
    <main className="flex-1 space-y-8 p-5 md:p-8">
      {/* Page heading */}
      <section className="space-y-3">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border bg-white p-5 space-y-4"
          >
            <div className="flex justify-between">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-9 w-9 rounded-lg" />
            </div>
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </section>

      {/* Main content */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-5 rounded-xl border bg-white p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-8 w-24" />
          </div>

          <Skeleton className="h-64 w-full rounded-lg" />
        </div>

        <div className="space-y-5 rounded-xl border bg-white p-5">
          <Skeleton className="h-5 w-32" />

          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-9 w-9 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-2 w-20" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent activity */}
      <section className="space-y-5 rounded-xl border bg-white p-5">
        <Skeleton className="h-5 w-36" />

        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center gap-4 border-b pb-4 last:border-0"
          >
            <Skeleton className="h-10 w-10 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-40 max-w-full" />
              <Skeleton className="h-2 w-28" />
            </div>
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        ))}
      </section>
    </main>
  );
}

export default function WorkspaceSkeletonPage() {
  return (
    <div
      className="flex min-h-screen bg-[#f5f7fa]"
      aria-busy="true"
      aria-label="Loading workspace"
    >
      <SidebarSkeleton />

      <div className="flex min-w-0 flex-1 flex-col">
        <HeaderSkeleton />
        <DashboardContentSkeleton />
      </div>
    </div>
  );
}
