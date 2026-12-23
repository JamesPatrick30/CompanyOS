
'use client';

import { useWorkspace } from "@/app/(workspace)/workspace-provider";

import DashboardOwnerPage from "@/components/dashboard/pages/dashboard-owner";
import DashboardManagerPage from "@/components/dashboard/pages/dashboard-manager";
import DashboardLeadPage from "@/components/dashboard/pages/dashboard-lead";
import DashboardMemberPage from "@/components/dashboard/pages/dashboard-member";

export function DashboardByRole() {
  const { user } = useWorkspace();

  const role = user?.membership?.role;

  switch (role) {
    case "OWNER":
      return <DashboardOwnerPage />;

    case "ADMIN":
      return <DashboardManagerPage />;

    // case "LEAD":
    //   return <DashboardLeadPage />;

    case "MEMBER":
      return <DashboardMemberPage />;

    default:
      return <div>Unknown role</div>;
  }
}
