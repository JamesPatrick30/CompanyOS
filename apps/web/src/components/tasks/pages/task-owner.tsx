"use client";

import { getOrganizationTasks } from "@/api/tasks/task.client";
import TaskWorkspace from "../shared/TaskWorkspace";

export default function TaskOwnerPage() {
    return (
        <TaskWorkspace
            title="Tasks"
            description="Manage tasks and monitor progress across your organization."
            loadTasks={getOrganizationTasks}
            canCreate
            canUpdateStatus
            showAssignee
            showProject
        />
    );
}