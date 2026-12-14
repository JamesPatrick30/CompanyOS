"use client";

import { RefreshCw, Send } from "lucide-react";

import { DepartmentsCard } from "@/components/membership/departments-card";
import { InvitationsOverviewCard } from "@/components/membership/invitations-overview-card";
import { MembershipHero } from "@/components/membership/membership-hero";
import { RecentInvitationsCard } from "@/components/membership/recent-invitations-card";
import { RecentMembersCard } from "@/components/membership/recent-members-card";
import { RolesCard } from "@/components/membership/roles-card";
import { ErrorState } from "@/components/shared/error-state";
import { CARD_CLASS } from "@/components/shared/section-card";
import { useMembershipOverview } from "@/hooks/use-membership-overview";
import { formatDateTime } from "@/lib/format";

import { getDepartment } from "@/api/department/department.client";

import { SendInvitationModal } from "@/components/membership/send-invitation-modal";
import { useState, useEffect } from "react";
import type { CreateInvitationDto } from "@repo/types";
import { sendInvitation } from "@/api/invitation/invitation.client";
export default function MembershipOwnerPage() {
  const {
    overview,
    invitations,
    overviewLoading,
    invitationsLoading,
    refreshing,
    overviewError,
    invitationsError,
    retry,
    refresh,
  } = useMembershipOverview();

  const [departments, setDepartments] = useState<any[]>([]);

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const departmentsData = await getDepartment();
        setDepartments(departmentsData);
      } catch (error) {
        console.error("Error fetching departments:", error);
      }
    };
    fetchDepartments();
  }, []);

  const [invitationModalOpen, setInvitationModalOpen] = useState(false);

  const handleSendInvitation = async (data: CreateInvitationDto) => {
    await sendInvitation(data);

    // Refresh membership overview and recent invitations.
    await refresh();
  };
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 pb-12">
      <SendInvitationModal
        open={invitationModalOpen}
        departments={departments}
        onClose={() => setInvitationModalOpen(false)}
        onSubmit={handleSendInvitation}
      />
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4 pb-2">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)] sm:text-4xl">
            Membership
          </h1>
          <p className="mt-2 max-w-xl text-[15px] leading-6 text-[var(--muted-foreground)]">
            Who belongs to your organization, what they can do, and who is still
            waiting to join.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {overview?.generatedAt && (
            <span className="hidden text-[13px] text-[var(--muted-foreground)] sm:inline">
              Updated {formatDateTime(overview.generatedAt)}
            </span>
          )}

          <button
            type="button"
            onClick={refresh}
            disabled={refreshing || overviewLoading}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 text-sm font-medium text-[var(--foreground)] shadow-[var(--shadow-sm)] hover:bg-[var(--muted)]"
          >
            <RefreshCw
              className={`size-4 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden
            />
            Refresh
          </button>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setInvitationModalOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--primary)] px-5 text-sm font-medium text-white shadow-sm transition hover:opacity-90"
          >
            <Send className="size-4" />
            Invite member
          </button>

          <button
            type="button"
            onClick={refresh}
            disabled={refreshing || overviewLoading}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-4 text-sm font-medium text-[var(--foreground)] shadow-[var(--shadow-sm)] hover:bg-[var(--muted)]"
          >
            <RefreshCw
              className={`size-4 ${refreshing ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>
      </header>

      {/* An overview failure replaces every overview-driven section */}
      {overviewError && !overviewLoading ? (
        <section className={CARD_CLASS}>
          <ErrorState message={overviewError} onRetry={retry} />
        </section>
      ) : (
        <>
          <MembershipHero
            summary={overview?.summary}
            loading={overviewLoading}
          />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <RolesCard
              roles={overview?.roles}
              total={overview?.summary?.total ?? 0}
              loading={overviewLoading}
            />
            <DepartmentsCard
              departments={overview?.departments}
              loading={overviewLoading}
            />
            <InvitationsOverviewCard
              invitations={overview?.invitations}
              loading={overviewLoading}
            />
          </div>

          <RecentMembersCard
            members={overview?.recentMembers}
            loading={overviewLoading}
          />
        </>
      )}

      {/* Independent data source: stays visible even if the overview fails */}
      <RecentInvitationsCard
        invitations={invitations}
        loading={invitationsLoading}
        error={invitationsError}
        onRetry={refresh}
      />
    </div>
  );
}
