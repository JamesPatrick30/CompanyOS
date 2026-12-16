import { Suspense } from "react";
import { getMyMembership } from "@/api/membership/membership.server";

import DashboardOwnerPage from "@/components/dashboard/pages/dashboard-owner";
import DashboardManagerPage from "@/components/dashboard/pages/dashboard-manager";
import DashboardLeadPage from "@/components/dashboard/pages/dashboard-lead";
import DashboardMemberPage from "@/components/dashboard/pages/dashboard-member";
import DashboardSkeleton from "@/components/dashboard/dashboard-skeleton";
interface DashboardPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function DashboardPage({ params }: DashboardPageProps) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardByRole />
    </Suspense>
  );
}

export async function DashboardByRole() {
  const membershipInfo = await getMyMembership();

  switch (membershipInfo.role) {
    case "OWNER":
      return <DashboardOwnerPage />;
    // case "MANAGER":
    //   return <DashboardManagerPage />;
    // case "LEAD":
    //   return <DashboardLeadPage />;
    case "MEMBER":
      return <DashboardMemberPage />;
    default:
      return <div>Unknown role</div>;
  }
}
