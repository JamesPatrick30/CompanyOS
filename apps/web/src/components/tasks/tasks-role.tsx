'use client';
import { useWorkspace } from "@/app/(workspace)/workspace-provider";

import TaskLeadPage from "@/components/tasks/pages/task-leader";
import TaskManagerPage from "@/components/tasks/pages/task-manager";
import TaskMemberPage from "@/components/tasks/pages/task-member";
import TaskOwnerPage from "@/components/tasks/pages/task-owner";
export function TasksByRole() {

  const { user } = useWorkspace();

  const role = user?.department?.role;
  const orgRole = user?.membership?.role;
  if (orgRole === "OWNER") {
    return <TaskOwnerPage />;
  }

  switch (role) {
    case "MANAGER":
      return <TaskManagerPage />;
    case "LEAD":
      return <TaskLeadPage />;
    case "MEMBER":
      return <TaskMemberPage />;
    default:
      return <div>Unknown role</div>;
  }
}