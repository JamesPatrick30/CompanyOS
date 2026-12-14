/**
 * Members page loading skeleton.
 * Drop-in: same default export, no props, no extra files.
 * Uses the app's semantic tokens (--muted, --card, --border, --muted-foreground).
 */

const TABLE_GRID =
  "md:grid-cols-[minmax(0,2.4fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_2.25rem]";

const COLUMNS = ["Member", "Department", "Role", "Status", "Joined"];
const ROW_COUNT = 8;

// Fixed widths (no Math.random) so server and client render identical HTML.
const NAME = ["w-32", "w-40", "w-28", "w-36", "w-32", "w-40", "w-28", "w-36"];
const EMAIL = ["w-44", "w-36", "w-48", "w-40", "w-32", "w-44", "w-36", "w-40"];
const DEPT = ["w-24", "w-20", "w-28", "w-16", "w-24", "w-20", "w-28", "w-16"];
const ROLE = ["w-20", "w-16", "w-24", "w-20", "w-16", "w-24", "w-20", "w-16"];
const STATUS = ["w-14", "w-16", "w-12", "w-14", "w-16", "w-12", "w-14", "w-16"];
const TABS = ["w-8", "w-12", "w-14", "w-12"];

// One soft light sweep, staggered top to bottom. Static under reduced motion.
const CSS = `
@keyframes ms-sweep {
  0%   { transform: translateX(-100%); }
  60%  { transform: translateX(100%); }
  100% { transform: translateX(100%); }
}
.ms-bone::after {
  animation: ms-sweep 2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
  animation-delay: var(--ms-delay, 0s);
}
@media (prefers-reduced-motion: reduce) {
  .ms-bone::after { animation: none; opacity: 0; }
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
      style={{ "--ms-delay": `${delay}s` } as React.CSSProperties}
      className={`ms-bone relative overflow-hidden rounded-lg bg-[var(--muted)] after:absolute after:inset-0 after:bg-gradient-to-r after:from-transparent after:via-[color-mix(in_oklab,var(--card)_65%,transparent)] after:to-transparent ${className}`}
    />
  );
}

const CARD =
  "rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-[0_1px_2px_rgba(0,0,0,0.03)]";

export default function MembershipSkeleton() {
  return (
    <main
      role="status"
      aria-busy="true"
      aria-live="polite"
      className="mx-auto w-full max-w-7xl space-y-8 p-6 lg:p-10"
    >
      <style>{CSS}</style>
      <span className="sr-only">Loading members…</span>

      {/* Header */}
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="space-y-3">
          <Bone className="h-3.5 w-24" />
          <Bone className="h-9 w-52 rounded-xl" delay={0.05} />
          <Bone className="h-4 w-80 max-w-full" delay={0.1} />
        </div>

        <div className="flex items-center gap-4">
          {/* Avatar stack */}
          <div className="hidden items-center sm:flex">
            {[0, 1, 2, 3].map((i) => (
              <Bone
                key={i}
                delay={0.1 + i * 0.04}
                className={`size-9 rounded-full border-2 border-[var(--background)] ${
                  i > 0 ? "-ml-2.5" : ""
                }`}
              />
            ))}
          </div>
          <Bone className="h-11 w-36 rounded-xl" delay={0.15} />
        </div>
      </header>

      {/* Summary */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className={`${CARD} space-y-5 p-5`}>
            <div className="flex items-center justify-between">
              <Bone className="h-4 w-24" delay={0.15 + i * 0.05} />
              <Bone className="size-10 rounded-xl" delay={0.15 + i * 0.05} />
            </div>

            <div className="space-y-2.5">
              <Bone className="h-9 w-20 rounded-xl" delay={0.2 + i * 0.05} />
              <Bone className="h-3 w-28" delay={0.25 + i * 0.05} />
            </div>

            {/* Share-of-total bar */}
            <Bone
              className="h-1.5 w-full rounded-full"
              delay={0.3 + i * 0.05}
            />
          </div>
        ))}
      </section>

      {/* Members table */}
      <section className={`${CARD} overflow-hidden`}>
        {/* Toolbar */}
        <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
          {/* Segmented tabs */}
          <div className="flex w-fit max-w-full gap-1 rounded-xl bg-[var(--muted)]/60 p-1">
            {TABS.map((width, i) => (
              <div
                key={i}
                className={`flex h-9 items-center rounded-lg px-4 ${
                  i === 0
                    ? "border border-[var(--border)] bg-[var(--card)] shadow-sm"
                    : ""
                }`}
              >
                <Bone
                  className={`h-3.5 ${width} rounded-full`}
                  delay={0.35 + i * 0.05}
                />
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <Bone className="h-11 w-full rounded-xl sm:w-72" delay={0.4} />
            <Bone className="h-11 w-28 shrink-0 rounded-xl" delay={0.45} />
          </div>
        </div>

        {/* Column headers (fixed text, rendered for real) */}
        <div
          aria-hidden="true"
          className={`hidden gap-4 border-y border-[var(--border)] bg-[var(--muted)]/40 px-5 py-3 text-xs font-medium text-[var(--muted-foreground)] md:grid ${TABLE_GRID}`}
        >
          {COLUMNS.map((c) => (
            <div key={c}>{c}</div>
          ))}
          <div />
        </div>

        {/* Rows: fade toward the bottom to suggest more below */}
        <div
          className="divide-y divide-[var(--border)] border-t border-[var(--border)] md:border-t-0"
          style={{
            WebkitMaskImage:
              "linear-gradient(to bottom, #000 60%, transparent 100%)",
            maskImage: "linear-gradient(to bottom, #000 60%, transparent 100%)",
          }}
        >
          {Array.from({ length: ROW_COUNT }).map((_, i) => {
            const d = 0.5 + i * 0.1;
            return (
              <div
                key={i}
                className={`grid gap-3 px-5 py-4 md:min-h-[4.5rem] md:items-center md:gap-4 ${TABLE_GRID}`}
              >
                {/* Member */}
                <div className="flex min-w-0 items-center gap-3.5">
                  <Bone className="size-11 shrink-0 rounded-full" delay={d} />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Bone
                      className={`h-4 max-w-full ${NAME[i % NAME.length]}`}
                      delay={d}
                    />
                    <Bone
                      className={`h-3 max-w-full ${EMAIL[i % EMAIL.length]}`}
                      delay={d + 0.04}
                    />
                  </div>
                </div>

                {/* Mobile: one wrapping row under the name. md+: columns. */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pl-[3.625rem] md:contents md:pl-0">
                  <Bone
                    className={`h-4 ${DEPT[i % DEPT.length]}`}
                    delay={d + 0.05}
                  />
                  <Bone
                    className={`h-6 rounded-md ${ROLE[i % ROLE.length]}`}
                    delay={d + 0.07}
                  />
                  <div className="flex items-center gap-2">
                    <Bone className="size-2 rounded-full" delay={d + 0.09} />
                    <Bone
                      className={`h-4 ${STATUS[i % STATUS.length]}`}
                      delay={d + 0.09}
                    />
                  </div>
                  <Bone className="h-4 w-20" delay={d + 0.11} />
                </div>

                {/* Row action */}
                <Bone
                  className="hidden size-9 rounded-lg md:block"
                  delay={d + 0.13}
                />
              </div>
            );
          })}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-[var(--border)] p-5">
          <Bone className="h-4 w-40" delay={1.3} />
          <div className="flex gap-2">
            <Bone className="h-10 w-24 rounded-xl" delay={1.35} />
            <Bone className="h-10 w-24 rounded-xl" delay={1.4} />
          </div>
        </div>
      </section>
    </main>
  );
}
