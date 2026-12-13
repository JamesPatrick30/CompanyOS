
import { Suspense } from 'react';
import { getInvitationByToken } from '@/api/invitation/invitation.server';
import type { InvitationResponse } from '@repo/types';

interface InvitePageProps {
  searchParams: Promise<{
    token?: string;
  }>;
}

interface InviteContentProps {
  searchParams: InvitePageProps['searchParams'];
}

// Static page shell
export default function InvitePage({
  searchParams,
}: InvitePageProps) {
  return (
    <Suspense fallback={<InviteLoading />}>
      <InviteContent searchParams={searchParams} />
    </Suspense>
  );
}

// Dynamic server-rendered content
async function InviteContent({
  searchParams,
}: InviteContentProps) {
  const { token } = await searchParams;

  if (!token) {
    return <div>Invalid invitation link.</div>;
  }

  let invitation: InvitationResponse;

  try {
    const response = await getInvitationByToken(token);

    if (!response) {
      return <div>Invalid or expired invitation link.</div>;
    }

    invitation = response;
  } catch (error) {
    console.error('Failed to fetch invitation:', error);

    return <div>Unable to load invitation.</div>;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center py-2">
      <h1 className="text-4xl font-bold">You're Invited!</h1>

      <div className="mt-6 rounded-lg border p-6 shadow">
        <h2 className="text-2xl font-semibold">
          Invitation Details
        </h2>

        <p className="mt-2">
          Organization: {invitation.organization.name}
        </p>

        <p className="mt-2">
          Role: {invitation.role}
        </p>

        <p className="mt-2">
          Expires At:{' '}
          {new Date(invitation.expiresAt).toLocaleString()}
        </p>
      </div>
    </div>
  );
}

function InviteLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-gray-500">Loading invitation...</p>
    </div>
  );
}
