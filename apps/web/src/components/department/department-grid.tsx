
import type { GetDepartmentResponse } from '@repo/types';
import { DepartmentCard } from './department-card';

interface DepartmentGridProps {
  departments: GetDepartmentResponse[];
  onRename: (department: GetDepartmentResponse) => void;
}

export function DepartmentGrid({
  departments,
  onRename,
}: DepartmentGridProps) {
  return (
    <section
      aria-label="Company departments"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
    >
      {departments.map((department) => (
        <DepartmentCard
          key={department.id}
          department={department}
          onRename={() => onRename(department)}
        />
      ))}
    </section>
  );
}
