import type { Invitation } from "@repo/types";

import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { SectionCard } from "@/components/shared/section-card";
import { Skeleton } from "@/components/shared/skeleton";
import { StatusPill } from "@/components/shared/status-pill";
import { formatDate, toLabel } from "@/lib/format";

export function RecentInvitationsCard({
  invitations,
  loading,
  error,
  onRetry,
}: {
  invitations: Invitation[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  return (
    <SectionCard
      title="Recent invitations"
      description="The latest invites sent to prospective members."
    >
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4"
            >
              <div className="w-full space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-3 w-20" />
              </div>
              <Skeleton className="h-6 w-20 shrink-0 rounded-full" />
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorState compact message={error} onRetry={onRetry} />
      ) : invitations.length > 0 ? (
        <ul className="-my-3.5 divide-y divide-[var(--border)]">
          {invitations.slice(0, 5).map((invitation) => (
            <li
              key={invitation.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3.5"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-[var(--foreground)]">
                  {invitation.email}
                </p>
                <p className="mt-0.5 text-[13px] text-[var(--muted-foreground)]">
                  {toLabel(invitation.role)}
                </p>
              </div>

              <div className="flex items-center gap-4">
                {(invitation.status === "PENDING" ||
                  invitation.status === "EXPIRED") && (
                  <span className="text-[13px] tabular-nums text-[var(--muted-foreground)]">
                    {invitation.status === "PENDING" ? "Expires" : "Expired"}{" "}
                    {formatDate(invitation.expiresAt)}
                  </span>
                )}

                <StatusPill status={invitation.status} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          title="No invitations sent"
          hint="Invite people to your organization and track their responses here."
        />
      )}
    </SectionCard>
  );
}
