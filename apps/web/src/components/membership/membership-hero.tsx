"use client";

import { EmptyState } from "@/components/shared/empty-state";
import { CARD_CLASS } from "@/components/shared/section-card";
import { Skeleton } from "@/components/shared/skeleton";
import { useEntered } from "@/hooks/use-entered";
import { formatNumber, percentage } from "@/lib/format";

import type { MembershipSummary } from "./types";

export function MembershipHero({
  summary,
  loading,
}: {
  summary?: MembershipSummary;
  loading: boolean;
}) {
  if (loading) return <MembershipHeroSkeleton />;

  if (!summary) {
    return (
      <section className={`${CARD_CLASS} p-6`}>
        <EmptyState
          title="Membership statistics are unavailable"
          hint="They will appear here once your organization has members."
        />
      </section>
    );
  }

  return <HeroContent summary={summary} />;
}

function HeroContent({ summary }: { summary: MembershipSummary }) {
  const entered = useEntered();

  const segments = [
    {
      key: "active",
      label: "Active",
      value: summary.active,
      color: "var(--success)",
    },
    {
      key: "pending",
      label: "Pending",
      value: summary.pending,
      color: "var(--warning)",
    },
    {
      key: "suspended",
      label: "Suspended",
      value: summary.suspended,
      color: "var(--info)",
    },
    {
      key: "inactive",
      label: "Inactive",
      value: summary.inactive,
      color: "color-mix(in srgb, var(--muted-foreground) 55%, transparent)",
    },
    {
      key: "terminated",
      label: "Terminated",
      value: summary.terminated,
      color: "var(--destructive)",
    },
  ];

  const activeRate = percentage(summary.active, summary.total);

  return (
    <section className={`${CARD_CLASS} p-6 sm:p-8`}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="text-[13px] font-medium text-[var(--muted-foreground)]">
            Total members
          </h2>
          <p className="mt-2 text-6xl font-semibold leading-none tracking-tighter tabular-nums text-[var(--foreground)] sm:text-7xl">
            {formatNumber(summary.total)}
          </p>
        </div>

        <div className="rounded-full bg-[var(--success-background)] px-3.5 py-1.5 text-sm font-medium tabular-nums text-[var(--success)]">
          {activeRate}% active
        </div>
      </div>

      <div
        role="img"
        aria-label={`Membership status: ${segments
          .map((s) => `${s.label} ${s.value}`)
          .join(", ")}`}
        className="mt-8 flex h-3 w-full gap-0.5 overflow-hidden rounded-full bg-[var(--muted)]"
      >
        {segments
          .filter((segment) => segment.value > 0)
          .map((segment) => (
            <div
              key={segment.key}
              className="h-full transition-[width] duration-700 ease-out first:rounded-l-full last:rounded-r-full"
              style={{
                backgroundColor: segment.color,
                width: entered
                  ? `${(segment.value / summary.total) * 100}%`
                  : "0%",
              }}
            />
          ))}
      </div>

      <dl className="mt-6 grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3 lg:grid-cols-5">
        {segments.map((segment) => (
          <div key={segment.key}>
            <dt className="flex items-center gap-2 text-[13px] text-[var(--muted-foreground)]">
              <span
                aria-hidden
                className="size-2 rounded-full"
                style={{ backgroundColor: segment.color }}
              />
              {segment.label}
            </dt>
            <dd className="mt-1 text-xl font-semibold tabular-nums tracking-tight text-[var(--foreground)]">
              {formatNumber(segment.value)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function MembershipHeroSkeleton() {
  return (
    <section className={`${CARD_CLASS} p-6 sm:p-8`} aria-busy="true">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-4 h-16 w-48" />
      <Skeleton className="mt-8 h-3 w-full rounded-full" />
      <div className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index}>
            <Skeleton className="h-3 w-16" />
            <Skeleton className="mt-3 h-6 w-10" />
          </div>
        ))}
      </div>
    </section>
  );
}
