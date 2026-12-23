'use client';
import { useWorkspace } from "@/app/(workspace)/workspace-provider";

import MembershipLeadPage from "@/components/membership/pages/membership-lead";
import MembershipManagerPage from "@/components/membership/pages/membership-manager";
import MembershipMemberPage from "@/components/membership/pages/membership-member";
import MembershipOwnerPage from "@/components/membership/pages/membership-owner";
export function MembershipByRole() {

  const { user } = useWorkspace();

  const role = user?.department?.role;
  const orgRole = user?.membership?.role;
  if (orgRole === "OWNER") {
    return <MembershipOwnerPage />;
  }

  switch (role) {
    case "MANAGER":
      return <MembershipManagerPage />;
    case "LEAD":
      return <MembershipLeadPage />;
    case "MEMBER":
      return <MembershipMemberPage />;
    default:
      return <div>Unknown role</div>;
  }
}