import type { ReactNode } from "react";
import Link from "next/link";
import { AlertCircle, Building2, Clock } from "lucide-react";

export const cardShell =
  "w-full max-w-md rounded-[calc(var(--radius)*2)] border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-md)] sm:p-8";

/** Page chrome shared by every state: brand mark + centered content. */
export function InviteShell({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-[var(--background)] px-4 py-10">
      <div className="flex items-center gap-2.5 text-[var(--foreground)]">
        <span className="flex size-9 items-center justify-center rounded-[var(--radius)] bg-[var(--primary)] text-[var(--primary-foreground)]">
          <Building2 className="size-5" aria-hidden="true" />
        </span>
        <span className="text-lg font-semibold tracking-tight">CompanyOS</span>
      </div>

      {children}
    </main>
  );
}

interface InviteStateCardProps {
  variant: "error" | "expired";
  title: string;
  description: string;
}

/** Dead-end states (missing, invalid, expired) with a clear way forward. */
export function InviteStateCard({
  variant,
  title,
  description,
}: InviteStateCardProps) {
  const Icon = variant === "expired" ? Clock : AlertCircle;
  const tone =
    variant === "expired"
      ? "bg-[var(--warning-background)] text-[var(--warning)]"
      : "bg-[var(--destructive-background)] text-[var(--destructive)]";

  return (
    <section role="alert" className={`${cardShell} text-center`}>
      <div
        className={`mx-auto flex size-14 items-center justify-center rounded-full ${tone}`}
      >
        <Icon className="size-7" aria-hidden="true" />
      </div>

      <h1 className="mt-5 text-xl font-semibold tracking-tight text-[var(--foreground)]">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
        {description}
      </p>

      <Link
        href="/login"
        className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-full bg-[var(--primary)] px-6 text-sm font-semibold text-[var(--primary-foreground)] shadow-[var(--shadow-sm)] hover:bg-[var(--primary-hover)]"
      >
        Go to login
      </Link>

      <p className="mt-4 text-xs text-[var(--muted-foreground)]">
        Need a new invitation? Ask the person who invited you to send it again.
      </p>
    </section>
  );
}

/** Skeleton that mirrors the real card so the page does not jump on load. */
export function InviteSkeleton() {
  const block = "animate-pulse rounded-[var(--radius)] bg-[var(--muted)]";

  return (
    <section role="status" aria-live="polite" className={cardShell}>
      <span className="sr-only">Loading invitation…</span>

      <div className={`${block} size-14`} />
      <div className={`${block} mt-5 h-3 w-32`} />
      <div className={`${block} mt-3 h-7 w-3/4`} />
      <div className={`${block} mt-3 h-3 w-full`} />

      <div className={`${block} mt-6 h-24 w-full`} />
      <div className={`${block} mt-6 h-11 w-full rounded-full`} />
    </section>
  );
}
