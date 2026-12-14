/**
 * Department dashboard loading skeleton.
 * Drop-in: same default export, no props, no extra files.
 * Uses the app's semantic tokens (--muted, --card, --border, --muted-foreground).
 */

// Fixed widths (no Math.random) so server and client render identical HTML.
const MEMBER_NAME = ["w-32", "w-40", "w-28", "w-36", "w-32"];
const MEMBER_EMAIL = ["w-44", "w-36", "w-48", "w-40", "w-32"];
const ROLE = ["w-20", "w-16", "w-24", "w-20", "w-16"];
const ACTIVITY = ["w-56", "w-44", "w-64", "w-48", "w-52"];
const WORKLOAD = ["w-24", "w-32", "w-28"];
const WORKLOAD_FILL = ["w-3/4", "w-1/2", "w-2/3"];

// One soft light sweep, staggered top to bottom. Static under reduced motion.
const CSS = `
@keyframes ds-sweep {
  0%   { transform: translateX(-100%); }
  60%  { transform: translateX(100%); }
  100% { transform: translateX(100%); }
}
.ds-bone::after {
  animation: ds-sweep 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  animation-delay: var(--ds-delay, 0s);
}
@media (prefers-reduced-motion: reduce) {
  .ds-bone::after { animation: none; opacity: 0; }
}
`;

function Bone({
  className = "",
  delay = 0,
}: {
  className?: string;
  delay?: number; // seconds
}) {
  return (
    <div
      aria-hidden="true"
      style={{ "--ds-delay": `${delay}s` } as React.CSSProperties}
      className={`ds-bone relative overflow-hidden rounded-lg bg-[var(--muted)] after:absolute after:inset-0 after:bg-gradient-to-r after:from-transparent after:via-[color-mix(in_oklab,var(--card)_65%,transparent)] after:to-transparent ${className}`}
    />
  );
}

const CARD =
  "rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[0_1px_2px_rgba(0,0,0,0.03),0_8px_24px_-12px_rgba(0,0,0,0.08)]";

export default function DepartmentSkeleton() {
  return (
    <main
      role="status"
      aria-busy="true"
      aria-live="polite"
      className="mx-auto w-full max-w-7xl space-y-8 p-6 lg:p-10"
    >
      <style>{CSS}</style>
      <span className="sr-only">Loading department dashboard…</span>

      {/* Header: title, welcome line, actions */}
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="space-y-3">
          <Bone className="h-3.5 w-28" />
          <Bone className="h-9 w-72 max-w-full rounded-xl" delay={0.05} />
          <Bone className="h-4 w-[26rem] max-w-full" delay={0.1} />
        </div>

        <div className="flex gap-3">
          <Bone className="h-11 w-28 rounded-xl" delay={0.12} />
          <Bone className="h-11 w-36 rounded-xl" delay={0.16} />
        </div>
      </header>

      {/* Department overview */}
      <section className={`${CARD} p-6`}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-5">
            <Bone className="size-16 shrink-0 rounded-2xl" delay={0.2} />
            <div className="space-y-3">
              <Bone className="h-6 w-48" delay={0.22} />
              <div className="flex items-center gap-2">
                <Bone className="size-6 rounded-full" delay={0.25} />
                <Bone className="h-4 w-36" delay={0.25} />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-8">
            <div className="hidden items-center sm:flex">
              {[0, 1, 2, 3, 4].map((i) => (
                <Bone
                  key={i}
                  delay={0.25 + i * 0.04}
                  className={`size-10 rounded-full border-2 border-[var(--card)] ${
                    i > 0 ? "-ml-3" : ""
                  }`}
                />
              ))}
            </div>
            <div className="space-y-2">
              <Bone className="h-3 w-20" delay={0.3} />
              <Bone className="h-6 w-16" delay={0.32} />
            </div>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={`${CARD} space-y-4 p-5`}>
            <div className="flex items-center justify-between">
              <Bone className="h-4 w-24" delay={0.3 + i * 0.05} />
              <Bone className="size-10 rounded-xl" delay={0.3 + i * 0.05} />
            </div>
            <Bone className="h-9 w-20 rounded-xl" delay={0.35 + i * 0.05} />
            <Bone className="h-3 w-28" delay={0.4 + i * 0.05} />
          </div>
        ))}
      </section>

      {/* Main content */}
      <section className="grid gap-6 lg:grid-cols-3">
        {/* Members */}
        <div className={`${CARD} overflow-hidden lg:col-span-2`}>
          <div className="flex items-center justify-between p-6">
            <div className="space-y-2.5">
              <Bone className="h-6 w-32" delay={0.5} />
              <Bone className="h-3.5 w-48" delay={0.54} />
            </div>
            <Bone className="h-10 w-24 rounded-xl" delay={0.56} />
          </div>

          <div
            className="divide-y divide-[var(--border)] border-t border-[var(--border)]"
            style={{
              WebkitMaskImage:
                "linear-gradient(to bottom, #000 65%, transparent 100%)",
              maskImage:
                "linear-gradient(to bottom, #000 65%, transparent 100%)",
            }}
          >
            {MEMBER_NAME.map((_, i) => {
              const d = 0.6 + i * 0.1;
              return (
                <div
                  key={i}
                  className="flex items-center gap-4 px-6 py-4 md:min-h-[4.5rem]"
                >
                  <Bone className="size-11 shrink-0 rounded-full" delay={d} />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Bone
                      className={`h-4 max-w-full ${MEMBER_NAME[i]}`}
                      delay={d}
                    />
                    <Bone
                      className={`h-3 max-w-full ${MEMBER_EMAIL[i]}`}
                      delay={d + 0.04}
                    />
                  </div>
                  <Bone
                    className={`hidden h-6 rounded-md sm:block ${ROLE[i]}`}
                    delay={d + 0.07}
                  />
                  <Bone
                    className="size-9 shrink-0 rounded-lg"
                    delay={d + 0.1}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Workload */}
          <div className={`${CARD} space-y-5 p-6`}>
            <Bone className="h-6 w-32" delay={0.5} />
            {WORKLOAD.map((width, i) => (
              <div key={i} className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <Bone className={`h-4 ${width}`} delay={0.55 + i * 0.06} />
                  <Bone className="h-4 w-10" delay={0.55 + i * 0.06} />
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--muted)]/60">
                  <Bone
                    className={`h-full rounded-full ${WORKLOAD_FILL[i]}`}
                    delay={0.6 + i * 0.06}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Recent activity */}
          <div className={`${CARD} space-y-5 p-6`}>
            <Bone className="h-6 w-36" delay={0.7} />
            {ACTIVITY.map((width, i) => (
              <div key={i} className="flex items-start gap-3">
                <Bone
                  className="mt-0.5 size-8 shrink-0 rounded-full"
                  delay={0.75 + i * 0.07}
                />
                <div className="min-w-0 flex-1 space-y-2">
                  <Bone
                    className={`h-4 max-w-full ${width}`}
                    delay={0.75 + i * 0.07}
                  />
                  <Bone className="h-3 w-20" delay={0.79 + i * 0.07} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
