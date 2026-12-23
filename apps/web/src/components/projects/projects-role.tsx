'use client';
import { useWorkspace } from "@/app/(workspace)/workspace-provider";

import ProjectsLeadPage  from "@/components/projects/pages/projects-lead";
import ProjectsManagerPage  from "@/components/projects/pages/projects-manager";
import ProjectsMemberPage  from "@/components/projects/pages/projects-member";
import ProjectsOwnerPage  from "@/components/projects/pages/projects-owner";

import { } from '@/api/department/department.client'
export function ProjectsByRole() {

  const { user } = useWorkspace();

  const role = user?.department?.role;
  const orgRole = user?.membership?.role;
  if (orgRole === "OWNER") {
    return <ProjectsOwnerPage />;
  }

  switch (role) {
    case "MANAGER":
      return <ProjectsManagerPage />;
    case "LEAD":
      return <ProjectsLeadPage />;
    case "MEMBER":
      return <ProjectsMemberPage />;
    default:
      return <div>Unknown role</div>;
  }
}