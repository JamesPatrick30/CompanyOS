
"use client";

import { createTask } from "@/api/tasks/task.client";
import { GetProjectsResponse, GetMembersResponse } from "@repo/types";
import { useMemo, useState, type FormEvent } from "react";

type CreateTaskModalProps = {
    projects: GetProjectsResponse[] | null;
    members: GetMembersResponse[] | null;
    onCreated?: () => void;
    onCancel?: () => void;
};

export default function CreateTaskForm({
    projects,
    members,
    onCreated,
    onCancel,
}: CreateTaskModalProps) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [priority, setPriority] = useState<"LOW" | "MEDIUM" | "HIGH" | "URGENT">("MEDIUM");

    const [projectId, setProjectId] = useState("");
    const [assigneeId, setAssigneeId] = useState("");

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState("");

    // Derive available members from the selected project.
    const filteredMembers = useMemo(() => {
        if (!projectId) return members ?? [];

        const selectedProject = projects?.find(
            (project) => project.id === projectId
        );

        if (!selectedProject) return [];

        return (members ?? []).filter((member) =>
            member.departmentAssignments.some(
                (assignment) =>
                    assignment.department.name === selectedProject.department.name
            )
        );
    }, [members, projects, projectId]);

    const handleProjectChange = (value: string) => {
        setProjectId(value);

        // Clear the assignee because the available members may change.
        setAssigneeId("");
    };

    const handleCreateTask = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!title.trim()) {
            setError("Task title is required.");
            return;
        }

        setIsSubmitting(true);
        setError("");

        try {
            await createTask({
                title: title.trim(),
                description: description.trim(),
                priority,
                dueDate: dueDate || undefined,
                projectId: projectId || undefined,
                assigneeMembershipId: assigneeId || undefined,
            });

            onCreated?.();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to create task. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleCreateTask} className="flex flex-col">

            {/* Header */}
            <div className="border-b border-gray-100 px-6 py-5">
                <h2 className="text-xl font-semibold text-gray-900">
                    Create task
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                    Create and assign a task to your team.
                </p>
            </div>

            {/* Form body */}
            <div className="flex flex-col gap-5 p-6">

                {/* Title */}
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-gray-700">
                        Task title <span className="text-red-500">*</span>
                    </label>

                    <input
                        type="text"
                        placeholder="What needs to be done?"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        maxLength={150}
                        required
                        className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
                    />
                </div>

                {/* Description */}
                <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-gray-700">
                        Description
                    </label>

                    <textarea
                        placeholder="Add more details about this task..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={4}
                        className="w-full resize-none rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-100"
                    />
                </div>

                {/* Project and Assignee */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-gray-700">
                            Project
                            <span className="ml-1 text-gray-400">(Optional)</span>
                        </label>

                        <select
                            value={projectId}
                            onChange={(e) => handleProjectChange(e.target.value)}
                            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-slate-500"
                        >
                            <option value="">No project</option>

                            {projects?.map((project) => (
                                <option key={project.id} value={project.id}>
                                    {project.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-gray-700">
                            Assignee
                            <span className="ml-1 text-gray-400">(Optional)</span>
                        </label>

                        <select
                            value={assigneeId}
                            onChange={(e) => setAssigneeId(e.target.value)}
                            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-slate-500"
                        >
                            <option value="">Unassigned</option>

                            {filteredMembers.map((member) => (
                                <option key={member.id} value={member.id}>
                                    {member.user[0]?.name ?? "Unnamed member"}
                                </option>
                            ))}
                        </select>

                        {projectId && (
                            <p className="text-xs text-gray-400">
                                Showing members from the selected project's department.
                            </p>
                        )}
                    </div>
                </div>

                {/* Priority and Due date */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-gray-700">
                            Priority
                        </label>

                        <select
                            value={priority}
                            onChange={(e) =>
                                setPriority(
                                    e.target.value as "LOW" | "MEDIUM" | "HIGH"
                                )
                            }
                            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-slate-500"
                        >
                            <option value="LOW">Low</option>
                            <option value="MEDIUM">Medium</option>
                            <option value="HIGH">High</option>
                            <option value="URGENT">Urgent</option>
                        </select>
                    </div>

                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-gray-700">
                            Due date
                        </label>

                        <input
                            type="date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-slate-500"
                        />
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div
                        role="alert"
                        className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
                    >
                        {error}
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-3 border-t border-gray-100 bg-gray-50/50 px-6 py-4">
                <button type="button" onClick={onCancel}>
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={isSubmitting || !title.trim()}
                    className="rounded-lg bg-slate-800 px-5 py-2 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isSubmitting ? "Creating..." : "Create task"}
                </button>
            </div>
        </form>
    );
}
