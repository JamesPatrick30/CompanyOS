"use client";

import { getMyTasks } from "@/api/tasks/task.client";
import TaskWorkspace from "../shared/TaskWorkspace";

export default function TaskMemberPage() {
    return (
        <TaskWorkspace
            title="My tasks"
            description="Keep track of your assignments, priorities, and deadlines."
            loadTasks={getMyTasks}
            canUpdateStatus
            showAssignee={false}
            showProject
        />
    );
}