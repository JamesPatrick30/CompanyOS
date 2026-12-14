// apps/web/src/app/[slug]/departments/page.tsx
import { Suspense } from "react";
import { getMyMembership } from "@/api/membership/membership.server";
import DepartmentMemberPage from "@/components/department/pages/department-member";
import DepartmentManagerPage from "@/components/department/pages/department-maneger";
import DepartmentOwnerPage from "@/components/department/pages/department-owner";
import DepartmentLeadPage from "@/components/department/pages/department-lead";
import DepartmentSkeleton from "@/components/department/department-skeleton";

export default function DepartmentPage() {
  return (
    <Suspense fallback={<DepartmentSkeleton />}>
      <DepartmentByRole />
    </Suspense>
  );
}

async function DepartmentByRole() {
  const membershipInfo = await getMyMembership();

  switch (membershipInfo.role) {
    case "OWNER":
      return <DepartmentOwnerPage />;
    case "MANAGER":
      return <DepartmentManagerPage />;
    case "LEAD":
      return <DepartmentLeadPage />;
    case "MEMBER":
      return <DepartmentMemberPage />;
    default:
      return <div>Unknown role</div>;
  }
}
