"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  Loader2,
  Shield,
  User,
} from "lucide-react";
import type { InvitationResponse } from "@repo/types";
import { acceptInvitation } from "@/api/invitation/invitation.client";
import { cardShell } from "./invite-states";

interface InvitationCardProps {
  invitation: InvitationResponse;
  token: string;
  expiry: { relative: string; date: string; urgent: boolean };
}

type Phase = "idle" | "accepting" | "redirecting";

function getInitials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0]?.toUpperCase())
      .join("") || "?"
  );
}

export function InvitationCard({
  invitation,
  token,
  expiry,
}: InvitationCardProps) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState("");

  const busy = phase !== "idle";
  const inviteUrl = `/invite?token=${encodeURIComponent(token)}`;
  const redirectTo = encodeURIComponent(inviteUrl);

  const orgName = invitation.organization.name;
  const roleRaw = String(invitation.role);
  const roleLabel =
    roleRaw.charAt(0).toUpperCase() + roleRaw.slice(1).toLowerCase();
  const RoleIcon = roleRaw === "ADMIN" ? Shield : User;

  async function handleAccept() {
    if (busy) return;

    setPhase("accepting");
    setError("");

    try {
      await acceptInvitation(token);

      router.replace("/memberships");
      router.refresh();
      // Stay in the "accepting" phase: the page is navigating away, and
      // re-enabling the button now would allow a double submit.
    } catch (err) {
      const e = err as Error & { status?: number };

      if (e.status === 401) {
        setPhase("redirecting");
        router.replace(`/login?redirectTo=${redirectTo}`);
        return;
      }

      setError(
        e.message || "Unable to accept the invitation. Please try again.",
      );
      setPhase("idle");
    }
  }

  const secondaryLink =
    "inline-flex h-11 items-center justify-center rounded-full border border-[var(--input)] bg-[var(--card)] px-4 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--muted)]";

  return (
    <section aria-labelledby="invite-title" className={cardShell}>
      {/* Organization identity */}
      <div className="flex size-14 items-center justify-center rounded-[calc(var(--radius)*1.5)] bg-[var(--accent)] text-lg font-semibold text-[var(--accent-foreground)]">
        <span aria-hidden="true">{getInitials(orgName)}</span>
      </div>

      <p className="mt-5 text-sm font-medium text-[var(--muted-foreground)]">
        You’ve been invited to join
      </p>
      <h1
        id="invite-title"
        className="mt-1 break-words text-2xl font-semibold tracking-tight text-[var(--foreground)]"
      >
        {orgName}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]">
        Accept to get access to this organization on CompanyOS.
      </p>

      {/* Details */}
      <dl className="mt-6 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--muted)]/50">
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <dt className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
            <RoleIcon className="size-4" aria-hidden="true" />
            Your role
          </dt>
          <dd className="rounded-full bg-[var(--secondary)] px-3 py-1 text-xs font-semibold text-[var(--secondary-foreground)]">
            {roleLabel}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <dt className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
            <CalendarClock className="size-4" aria-hidden="true" />
            Expires
          </dt>
          <dd className="text-right">
            <span className="flex items-center justify-end gap-2 text-sm font-medium text-[var(--foreground)]">
              {expiry.urgent && (
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full bg-[var(--warning)]"
                />
              )}
              {expiry.relative}
            </span>
            <span className="block text-xs text-[var(--muted-foreground)]">
              {expiry.date}
            </span>
          </dd>
        </div>
      </dl>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-[var(--radius)] border border-[var(--destructive)]/30 bg-[var(--destructive-background)] px-4 py-3 text-sm text-[var(--destructive)]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Primary action */}
      <button
        type="button"
        onClick={handleAccept}
        disabled={busy}
        aria-describedby="invite-auth-hint"
        className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-6 text-sm font-semibold text-[var(--primary-foreground)] shadow-[var(--shadow-sm)] hover:bg-[var(--primary-hover)] disabled:opacity-70"
      >
        {phase === "accepting" && (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Accepting…
          </>
        )}
        {phase === "redirecting" && (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Taking you to log in…
          </>
        )}
        {phase === "idle" && (
          <>
            Accept invitation
            <ArrowRight className="size-4" aria-hidden="true" />
          </>
        )}
      </button>

      <p
        id="invite-auth-hint"
        className="mt-3 text-center text-xs text-[var(--muted-foreground)]"
      >
        If you’re not logged in yet, we’ll ask you to log in first and bring you
        back here.
      </p>

      {/* Account options */}
      <div className="mt-6 border-t border-[var(--border)] pt-5">
        <p className="mb-3 text-center text-xs font-medium uppercase tracking-wide text-[var(--muted-foreground)]">
          Set up your account first
        </p>

        <div className="grid grid-cols-2 gap-3">
          <Link
            href={`/login?redirectTo=${redirectTo}`}
            className={secondaryLink}
          >
            Log in
          </Link>
          <Link
            href={`/register?redirectTo=${redirectTo}`}
            className={secondaryLink}
          >
            Create account
          </Link>
        </div>
      </div>
    </section>
  );
}
