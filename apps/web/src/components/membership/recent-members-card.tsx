import { EmptyState } from '@/components/shared/empty-state';
import { SectionCard } from '@/components/shared/section-card';
import { Skeleton } from '@/components/shared/skeleton';
import { StatusPill } from '@/components/shared/status-pill';
import { formatDate, getInitials, toLabel } from '@/lib/format';

import type { RecentMember } from './types';

export function RecentMembersCard({
  members,
  loading,
}: {
  members?: RecentMember[];
  loading: boolean;
}) {
  return (
    <SectionCard
      title="Recent members"
      description="The latest people to join your organization."
    >
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3">
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="w-full space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-56" />
              </div>
            </div>
          ))}
        </div>
      ) : members?.length ? (
        <div className="-mx-2 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="text-[13px] text-[var(--muted-foreground)]">
                <th className="px-2 pb-3 font-medium">Member</th>
                <th className="px-2 pb-3 font-medium">Role</th>
                <th className="px-2 pb-3 font-medium">Status</th>
                <th className="hidden px-2 pb-3 text-right font-medium sm:table-cell">
                  Joined
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[var(--border)] border-t border-[var(--border)]">
              {members.map((member) => (
                <tr key={member.id} className="hover:bg-[var(--muted)]/50">
                  <td className="px-2 py-3.5">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden
                        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[13px] font-semibold text-[var(--accent-foreground)]"
                      >
                        {getInitials(member.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[var(--foreground)]">
                          {member.name}
                        </p>
                        <p className="truncate text-[13px] text-[var(--muted-foreground)]">
                          {member.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-2 py-3.5 text-[var(--foreground)]">
                    {toLabel(member.role)}
                  </td>

                  <td className="px-2 py-3.5">
                    <StatusPill status={member.status} />
                  </td>

                  <td className="hidden px-2 py-3.5 text-right tabular-nums text-[var(--muted-foreground)] sm:table-cell">
                    {formatDate(member.joinedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title="No members yet"
          hint="Members appear here as soon as they join."
        />
      )}
    </SectionCard>
  );
}
