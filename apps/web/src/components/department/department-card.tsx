
import type { GetDepartmentResponse } from '@repo/types';
import { Building2, MoreHorizontal, Pencil } from 'lucide-react';

interface DepartmentCardProps {
  department: GetDepartmentResponse;
  onRename: () => void;
}

export function DepartmentCard({
  department,
  onRename,
}: DepartmentCardProps) {
  return (
    <article className="group rounded-xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-[var(--shadow-sm)] transition-all hover:border-[var(--ring)] hover:shadow-[var(--shadow-md)]">
      <div className="flex items-start justify-between">
        <div className="flex size-11 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
          <Building2 size={21} />
        </div>

        <button
          onClick={onRename}
          aria-label={`Rename ${department.name}`}
          title="Rename department"
          className="rounded-lg p-2 text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
        >
          <Pencil size={17} />
        </button>
      </div>

      <div className="mt-5 space-y-1">
        <h3 className="text-lg font-semibold text-[var(--foreground)]">
          {department.name}
        </h3>

        <p className="text-sm text-[var(--muted-foreground)]">
          Company department
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-4">
        <span className="text-xs font-medium text-[var(--muted-foreground)]">
          Department
        </span>

        <span className="rounded-md bg-[var(--success-background)] px-2.5 py-1 text-xs font-medium text-[var(--success)]">
          Active
        </span>
      </div>
    </article>
  );
}
