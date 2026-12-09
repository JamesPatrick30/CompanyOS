
import { Building2, Plus } from 'lucide-react';

interface DepartmentEmptyStateProps {
  onCreate: () => void;
}

export function DepartmentEmptyState({
  onCreate,
}: DepartmentEmptyStateProps) {
  return (
    <section className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border)] bg-[var(--card)] px-6 py-12 text-center">
      <div className="flex size-16 items-center justify-center rounded-2xl bg-[var(--accent)] text-[var(--accent-foreground)]">
        <Building2 size={30} />
      </div>

      <h2 className="mt-5 text-xl font-semibold text-[var(--foreground)]">
        No departments yet
      </h2>

      <p className="mt-2 max-w-sm text-sm leading-6 text-[var(--muted-foreground)]">
        Start organizing your organization by creating your first department.
        You can assign employees and managers later.
      </p>

      <button
        onClick={onCreate}
        className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
      >
        <Plus size={17} />
        Create your first department
      </button>
    </section>
  );
}
