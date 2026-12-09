
import { Plus, Building2 } from 'lucide-react';

interface DepartmentHeaderProps {
  count: number;
  onCreate: () => void;
}

export function DepartmentHeader({
  count,
  onCreate,
}: DepartmentHeaderProps) {
  return (
    <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-sm font-medium text-[var(--muted-foreground)]">
          <Building2 size={16} />
          Organization / Departments
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-[var(--foreground)]">
          Departments
        </h1>

        <p className="text-sm text-[var(--muted-foreground)]">
          Organize your company into departments and manage their structure.
        </p>

        <p className="text-sm font-medium text-[var(--secondary-foreground)]">
          {count} {count === 1 ? 'department' : 'departments'}
        </p>
      </div>

      <button
        onClick={onCreate}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-5 text-sm font-semibold text-[var(--primary-foreground)] shadow-[var(--shadow-sm)] hover:bg-[var(--primary-hover)]"
      >
        <Plus size={18} />
        Create department
      </button>
    </section>
  );
}
