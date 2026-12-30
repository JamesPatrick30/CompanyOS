"use client";

import { getOrganizationTasks } from "@/api/tasks/task.client";
import TaskWorkspace from "../shared/TaskWorkspace";

export default function TaskLeaderPage() {
    return (
        <TaskWorkspace
            title="Team tasks"
            description="Track assignments and monitor your team's work."
            loadTasks={getOrganizationTasks}
            canCreate
            canUpdateStatus
            showAssignee
            showProject
        />
    );
}