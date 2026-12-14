import { Suspense } from "react";
import type { Metadata } from "next";
import { getInvitationByToken } from "@/api/invitation/invitation.server";
import type { InvitationResponse } from "@repo/types";
import { InvitationCard } from "./invitation-card";
import { InviteShell, InviteSkeleton, InviteStateCard } from "./invite-states";

// The URL carries a secret token: keep it out of search results and out of
// the Referer header sent to any third-party request from this page.
export const metadata: Metadata = {
  title: "Accept invitation · CompanyOS",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

interface InvitePageProps {
  searchParams: Promise<{
    token?: string;
  }>;
}

export default function InvitePage({ searchParams }: InvitePageProps) {
  return (
    <InviteShell>
      <Suspense fallback={<InviteSkeleton />}>
        <InviteContent searchParams={searchParams} />
      </Suspense>
    </InviteShell>
  );
}

/**
 * Formatted on the server and passed down as plain strings. Formatting dates
 * inside the client component can produce a different result on the server and
 * in the browser (locale / time zone) and cause a hydration mismatch.
 */
function getExpiry(expiresAt: string | Date) {
  const date = new Date(expiresAt);
  const msLeft = date.getTime() - Date.now();
  const hoursLeft = Math.max(1, Math.ceil(msLeft / 3_600_000));
  const daysLeft = Math.ceil(msLeft / 86_400_000);

  const relative =
    hoursLeft < 24
      ? `in ${hoursLeft} ${hoursLeft === 1 ? "hour" : "hours"}`
      : `in ${daysLeft} ${daysLeft === 1 ? "day" : "days"}`;

  return {
    expired: msLeft <= 0,
    relative,
    date: new Intl.DateTimeFormat("en-US", { dateStyle: "long" }).format(date),
    urgent: msLeft > 0 && msLeft <= 2 * 86_400_000,
  };
}

async function InviteContent({ searchParams }: InvitePageProps) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <InviteStateCard
        variant="error"
        title="This invitation link is incomplete"
        description="The link is missing its invitation code. Open it again from your invitation email, or ask for a new one."
      />
    );
  }

  let invitation: InvitationResponse;

  try {
    invitation = await getInvitationByToken(token);
  } catch {
    return (
      <InviteStateCard
        variant="error"
        title="This invitation isn’t valid"
        description="It may have expired, been cancelled, or already been used."
      />
    );
  }

  const expiry = getExpiry(invitation.expiresAt);

  if (expiry.expired) {
    return (
      <InviteStateCard
        variant="expired"
        title={`Your invitation to ${invitation.organization.name} has expired`}
        description={`It expired on ${expiry.date}.`}
      />
    );
  }

  return (
    <InvitationCard
      invitation={invitation}
      token={token}
      expiry={{
        relative: expiry.relative,
        date: expiry.date,
        urgent: expiry.urgent,
      }}
    />
  );
}
