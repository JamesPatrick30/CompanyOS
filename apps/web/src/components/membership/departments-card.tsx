import { EmptyState } from "@/components/shared/empty-state";
import { SectionCard } from "@/components/shared/section-card";
import { Skeleton } from "@/components/shared/skeleton";

import { Donut } from "./donut";
import { LegendRow } from "./legend-row";
import type { MembershipDepartments } from "./types";

export function DepartmentsCard({
  departments,
  loading,
}: {
  departments?: MembershipDepartments;
  loading: boolean;
}) {
  return (
    <SectionCard
      title="Departments"
      description="Members placed in a department."
    >
      {loading ? (
        <div className="flex items-center gap-6">
          <Skeleton className="size-32 shrink-0 rounded-full" />
          <div className="w-full space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
        </div>
      ) : departments ? (
        <div className="flex items-center gap-6">
          <Donut
            value={departments.assignedMembers}
            total={departments.assignedMembers + departments.unassignedMembers}
          />

          <div className="w-full space-y-3">
            <LegendRow
              label="Departments"
              value={departments.total}
              color="var(--info)"
            />
            <LegendRow
              label="Assigned"
              value={departments.assignedMembers}
              color="var(--primary)"
            />
            <LegendRow
              label="Unassigned"
              value={departments.unassignedMembers}
              color="var(--muted-foreground)"
            />
          </div>
        </div>
      ) : (
        <EmptyState
          title="No department data"
          hint="Create a department to start organizing members."
        />
      )}
    </SectionCard>
  );
}
