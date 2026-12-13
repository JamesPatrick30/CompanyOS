import { EmptyState } from '@/components/shared/empty-state';
import { SectionCard } from '@/components/shared/section-card';
import { Skeleton } from '@/components/shared/skeleton';

import { BarRow } from './bar-row';
import type { MembershipRoles } from './types';

export function RolesCard({
  roles,
  total,
  loading,
}: {
  roles?: MembershipRoles;
  total: number;
  loading: boolean;
}) {
  return (
    <SectionCard title="Roles" description="How access is distributed.">
      {loading ? (
        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index}>
              <Skeleton className="h-4 w-full" />
              <Skeleton className="mt-3 h-1.5 w-full rounded-full" />
            </div>
          ))}
        </div>
      ) : roles ? (
        <div className="space-y-6">
          <BarRow label="Owners" value={roles.owner} total={total} />
          <BarRow label="Administrators" value={roles.admin} total={total} />
          <BarRow label="Members" value={roles.member} total={total} />
        </div>
      ) : (
        <EmptyState
          title="No role data"
          hint="Role counts show up once members are added."
        />
      )}
    </SectionCard>
  );
}
