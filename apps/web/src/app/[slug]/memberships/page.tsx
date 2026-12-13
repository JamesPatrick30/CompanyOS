import { getMyMembership } from "@/api/membership/membership.server";
import MembershipLeadPage from "@/components/membership/pages/membership-lead";
import MembershipManagerPage from "@/components/membership/pages/membership-manager";
import MembershipMemberPage from "@/components/membership/pages/membership-member";
import MembershipOwnerPage from "@/components/membership/pages/membership-owner";
import { Suspense } from "react";

import MembershipSkeleton from "@/components/membership/membership-skeleton";
export default async function MembershipPage() {
    return (
        <Suspense fallback={<MembershipSkeleton />}>
            <MembershipByRole />
        </Suspense>
    );
}

async function MembershipByRole() {
  const membershipInfo = await getMyMembership();

    switch (membershipInfo.role) {
        case 'OWNER':
            return <MembershipOwnerPage />;
        case 'MANAGER':
            return <MembershipManagerPage />;
        case 'LEAD':
            return <MembershipLeadPage />;
        case 'MEMBER':
            return <MembershipMemberPage />;
        default:
            return <div>Unknown role</div>;
    }
}