import { MembershipOverviewResponse } from "@repo/types";
// import { CARD } from '@/components/ui/card';
import { formatNumber, percentage } from "@/lib/format";
import { useEntered } from "@/components/membership/membership-useEntered";
const CARD =
  "rounded-[calc(var(--radius)*1.6)] border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)]";

export function MembershipHero({
  summary,
}: {
  summary: MembershipOverviewResponse["summary"];
}) {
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
    <section className={`${CARD} p-6 sm:p-8`}>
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
              className="h-full first:rounded-l-full last:rounded-r-full transition-[width] duration-700 ease-out"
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
