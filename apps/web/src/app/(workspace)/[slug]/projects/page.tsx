
import { Suspense } from "react";

import MembershipSkeleton from "@/components/membership/membership-skeleton";
import { ProjectsByRole } from "@/components/projects/projects-role";
export default async function ProjectsPage() {
  return (
    <Suspense fallback={<MembershipSkeleton />}>
      <ProjectsByRole />
    </Suspense>
  );
}
