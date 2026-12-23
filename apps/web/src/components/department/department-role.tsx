'use client';
import { useWorkspace } from "@/app/(workspace)/workspace-provider";

import DepartmentMemberPage from "@/components/department/pages/department-member";
import DepartmentManagerPage from "@/components/department/pages/department-maneger";
import DepartmentOwnerPage from "@/components/department/pages/department-owner";
import DepartmentLeadPage from "@/components/department/pages/department-lead";
export function DepartmentByRole() {

  const { user } = useWorkspace();

  const role = user?.membership?.role;

  switch (role) {
    case "OWNER":
      return <DepartmentOwnerPage />;
    case "ADMIN":
      return <DepartmentManagerPage />;
    // case "LEAD":
    //   return <DepartmentLeadPage />;
    case "MEMBER":
      return <DepartmentMemberPage />;
    default:
      return <div>Unknown role</div>;
  }
}