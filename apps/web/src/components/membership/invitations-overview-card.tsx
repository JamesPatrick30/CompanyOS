import { EmptyState } from "@/components/shared/empty-state";
import { SectionCard } from "@/components/shared/section-card";
import { Skeleton } from "@/components/shared/skeleton";
import { formatNumber, percentage } from "@/lib/format";

import { LegendRow } from "./legend-row";
import type { MembershipInvitationSummary } from "./types";

export function InvitationsOverviewCard({
  invitations,
  loading,
}: {
  invitations?: MembershipInvitationSummary;
  loading: boolean;
}) {
  return (
    <SectionCard
      title="Invitations"
      description="Responses to invites you've sent."
    >
      {loading ? (
        <div>
          <Skeleton className="h-10 w-28" />
          <div className="mt-6 space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-4 w-full" />
            ))}
          </div>
        </div>
      ) : invitations ? (
        <div>
          <p className="text-4xl font-semibold leading-none tracking-tight tabular-nums text-[var(--foreground)]">
            {percentage(invitations.accepted, invitations.total)}%
          </p>
          <p className="mt-2 text-[13px] text-[var(--muted-foreground)]">
            accepted of {formatNumber(invitations.total)} sent
          </p>

          <div className="mt-6 space-y-3">
            <LegendRow
              label="Accepted"
              value={invitations.accepted}
              color="var(--success)"
            />
            <LegendRow
              label="Pending"
              value={invitations.pending}
              color="var(--warning)"
            />
            <LegendRow
              label="Expired"
              value={invitations.expired}
              color="var(--destructive)"
            />
            <LegendRow
              label="Revoked"
              value={invitations.revoked}
              color="var(--muted-foreground)"
            />
          </div>
        </div>
      ) : (
        <EmptyState
          title="No invitation data"
          hint="Invite someone to see response rates here."
        />
      )}
    </SectionCard>
  );
}
