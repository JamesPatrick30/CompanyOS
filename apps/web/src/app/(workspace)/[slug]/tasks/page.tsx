
import { Suspense } from "react";

import MembershipSkeleton from "@/components/membership/membership-skeleton";
import { TasksByRole } from "@/components/tasks/tasks-role";
export default async function TasksPage() {
  return (
    <Suspense fallback={<MembershipSkeleton />}>
      <TasksByRole />
    </Suspense>
  );
}
