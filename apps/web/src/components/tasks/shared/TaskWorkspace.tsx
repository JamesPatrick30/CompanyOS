"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type {
    TaskListItem,
    GetProjectsResponse,
    GetMembersResponse,
    TaskStatusType,
    UpdateStatusDto,
} from "@repo/types";

import { updateTaskStatus } from "@/api/tasks/task.client";
import { getProjects } from "@/api/projects/projects.client";
import { getMembers } from "@/api/membership/membership";
import CreateTaskForm from "@/components/tasks/CreateTaskForm";

import {
    PRIORITY_OPTIONS,
    STATUS_OPTIONS,
    controlClass,
    isOverdue,
    primaryButton,
    secondaryButton,
} from "../workspace/task-ui";
import { TaskBoard } from "../workspace/task-board";
import { Dialog, TaskDetails, TaskList } from "../workspace/task-views";

type TaskWorkspaceProps = {
    title: string;
    description: string;
    loadTasks: () => Promise<TaskListItem[]>;
    canCreate?: boolean;
    canUpdateStatus?: boolean;
    showAssignee?: boolean;
    showProject?: boolean;
};

const VIEWS = [
    { value: "ALL", label: "All" },
    ...STATUS_OPTIONS,
    { value: "OVERDUE", label: "Overdue" },
];

const matchesView = (task: TaskListItem, view: string) =>
    view === "ALL" || (view === "OVERDUE" ? isOverdue(task) : task.status === view);

export default function TaskWorkspace({
    title,
    description,
    loadTasks,
    canCreate = false,
    canUpdateStatus = false,
    showAssignee = true,
    showProject = true,
}: TaskWorkspaceProps) {
    const [tasks, setTasks] = useState<TaskListItem[]>([]);
    const [projects, setProjects] = useState<GetProjectsResponse[]>([]);
    const [members, setMembers] = useState<GetMembersResponse[]>([]);

    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [loadFailed, setLoadFailed] = useState(false);

    const [search, setSearch] = useState("");
    const [view, setView] = useState("ALL");
    const [layout, setLayout] = useState<"list" | "board">("board");
    const [priorityFilter, setPriorityFilter] = useState("ALL");

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
    const [updatingTaskId, setUpdatingTaskId] = useState<string | null>(null);

    const refreshTasks = useCallback(async (initial = false) => {
        try {
            if (initial) setIsLoading(true);
            else setIsRefreshing(true);
            setError(null);
            setTasks(await loadTasks());
            setLoadFailed(false);
        } catch (err) {
            setLoadFailed(true);
            setError(err instanceof Error ? err.message : "Unable to load tasks.");
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [loadTasks]);

    useEffect(() => {
        void refreshTasks(true);
    }, [refreshTasks]);

    useEffect(() => {
        if (!canCreate) return;
        let active = true;

        Promise.all([getProjects(), getMembers()])
            .then(([projectData, memberData]) => {
                if (!active) return;
                setProjects(projectData);
                setMembers(memberData);
            })
            .catch(err => {
                if (active) console.error("Failed to load task resources:", err);
            });

        return () => {
            active = false;
        };
    }, [canCreate]);

    const filteredTasks = useMemo(() => {
        const query = search.toLowerCase().trim();
        return tasks.filter(task => {
            const matchesSearch =
                !query ||
                [task.title, task.description, task.project?.name, task.assignee?.name]
                    .some(text => text?.toLowerCase().includes(query));
            const matchesPriority = priorityFilter === "ALL" || task.priority === priorityFilter;
            return matchesSearch && matchesPriority && matchesView(task, view);
        });
    }, [tasks, search, view, priorityFilter]);

    // Derived from the list, so the drawer never shows a status the server rejected.
    const selectedTask = tasks.find(task => task.id === selectedTaskId) ?? null;
    const hasFilters = search !== "" || view !== "ALL" || priorityFilter !== "ALL";

    const handleStatusChange = async (taskId: string, status: string) => {
        try {
            setUpdatingTaskId(taskId);
            setError(null);
            await updateTaskStatus(taskId, { status: status as TaskStatusType } as UpdateStatusDto);
            await refreshTasks();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to update task status.");
        } finally {
            setUpdatingTaskId(null);
        }
    };

    const handleTaskCreated = async () => {
        setIsCreateModalOpen(false);
        await refreshTasks();
    };

    const clearFilters = () => {
        setSearch("");
        setView("ALL");
        setPriorityFilter("ALL");
    };

    if (isLoading) {
        return (
            <div role="status" aria-label="Loading tasks" className="animate-pulse space-y-5">
                <div className="h-12 w-64 rounded-(--radius) bg-(--muted)" />
                <div className="overflow-hidden rounded-(--radius) border border-(--border) bg-(--card)">
                    {[1, 2, 3, 4, 5, 6].map(row => (
                        <div key={row} className="border-b border-(--border) p-4">
                            <div className="h-5 rounded bg-(--muted)" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-5 text-(--foreground) bg-white h-full">
            <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between p-5">
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
                    <p className="mt-1 text-sm text-(--muted-foreground)">{description}</p>
                </div>
                <div className="flex gap-2">
                    <button type="button" onClick={() => void refreshTasks()} disabled={isRefreshing} className={secondaryButton}>
                        {isRefreshing ? "Refreshing…" : "Refresh"}
                    </button>
                    {canCreate && (
                        <button type="button" onClick={() => setIsCreateModalOpen(true)} className={primaryButton}>
                            Create task
                        </button>
                    )}
                </div>
            </header>

            {error && (
                <div role="alert" className="flex items-center justify-between gap-4 rounded-(--radius) border border-(--destructive) bg-(--destructive-background) px-4 py-2 text-sm">
                    <span>{error}</span>
                    <span className="flex gap-4 font-medium">
                        {loadFailed && <button type="button" onClick={() => void refreshTasks()}>Try again</button>}
                        <button type="button" onClick={() => setError(null)}>Dismiss</button>
                    </span>
                </div>
            )}

            <section aria-label="Tasks" className="overflow-hidden rounded-(--radius) border border-(--border) bg-(--card)">
                {layout === "list" && (
                <div role="group" aria-label="Filter by status" className="flex gap-1 overflow-x-auto border-b border-(--border) px-2">
                    {VIEWS.map(option => (
                        <button
                            key={option.value}
                            type="button"
                            aria-pressed={view === option.value}
                            onClick={() => setView(option.value)}
                            className={`h-11 shrink-0 border-b-2 px-3 text-sm font-medium ${
                                view === option.value
                                    ? "border-(--primary) text-(--foreground)"
                                    : "border-transparent text-(--muted-foreground) hover:text-(--foreground)"
                            }`}
                        >
                            {option.label}
                            <span className="ml-1.5 text-xs tabular-nums">
                                {tasks.filter(task => matchesView(task, option.value)).length}
                            </span>
                        </button>
                    ))}
                </div>
                )}

                <div className="flex flex-col gap-2 border-b border-(--border) p-3 sm:flex-row sm:items-center">
                    <input
                        type="search"
                        aria-label="Search tasks"
                        placeholder="Search tasks…"
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                        className={`${controlClass} sm:w-72`}
                    />
                    <select
                        aria-label="Filter by priority"
                        value={priorityFilter}
                        onChange={event => setPriorityFilter(event.target.value)}
                        className={controlClass}
                    >
                        <option value="ALL">All priorities</option>
                        {PRIORITY_OPTIONS.map(option => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                    </select>
                    {layout === "board" && (
                        <button
                            type="button"
                            aria-pressed={view === "OVERDUE"}
                            onClick={() => setView(view === "OVERDUE" ? "ALL" : "OVERDUE")}
                            className={`${secondaryButton} ${view === "OVERDUE" ? "bg-(--accent)" : ""}`}
                        >
                            Overdue only
                        </button>
                    )}
                    {hasFilters && (
                        <button type="button" onClick={clearFilters} className="h-10 px-2 text-sm font-medium text-(--primary)">
                            Clear filters
                        </button>
                    )}
                    <p aria-live="polite" className="text-xs text-(--muted-foreground) sm:ml-auto">
                        {filteredTasks.length} of {tasks.length} tasks
                    </p>
                    <div role="group" aria-label="Layout" className="flex gap-1">
                        {(["list", "board"] as const).map(option => (
                            <button
                                key={option}
                                type="button"
                                aria-pressed={layout === option}
                                onClick={() => {
                                    setLayout(option);
                                    setView("ALL");
                                }}
                                className={`h-10 rounded-(--radius) px-3 text-sm font-medium capitalize ${
                                    layout === option ? "bg-(--muted)" : "text-(--muted-foreground)"
                                }`}
                            >
                                {option}
                            </button>
                        ))}
                    </div>
                </div>

                {layout === "board" && tasks.length > 0 && filteredTasks.length > 0 ? (
                    <TaskBoard
                        tasks={filteredTasks}
                        showProject={showProject}
                        showAssignee={showAssignee}
                        canUpdateStatus={canUpdateStatus}
                        updatingTaskId={updatingTaskId}
                        onSelect={setSelectedTaskId}
                        onStatusChange={(id, status) => void handleStatusChange(id, status)}
                        onAddTask={canCreate ? () => setIsCreateModalOpen(true) : undefined}
                    />
                ) : filteredTasks.length === 0 ? (
                    <div className="px-6 py-14 text-center">
                        <h2 className="font-semibold">
                            {tasks.length > 0 ? "No matching tasks" : loadFailed ? "Tasks couldn’t be loaded" : "No tasks yet"}
                        </h2>
                        <p className="mt-1 text-sm text-(--muted-foreground)">
                            {tasks.length > 0
                                ? "Try changing your search or filters."
                                : loadFailed
                                  ? "Use Refresh to try again."
                                  : "Tasks will appear here when they are created or assigned."}
                        </p>
                        {canCreate && tasks.length === 0 && !loadFailed && (
                            <button type="button" onClick={() => setIsCreateModalOpen(true)} className={`mt-4 ${primaryButton}`}>
                                Create your first task
                            </button>
                        )}
                    </div>
                ) : (
                    <TaskList
                        tasks={filteredTasks}
                        showProject={showProject}
                        showAssignee={showAssignee}
                        canUpdateStatus={canUpdateStatus}
                        updatingTaskId={updatingTaskId}
                        onSelect={setSelectedTaskId}
                        onStatusChange={(id, status) => void handleStatusChange(id, status)}
                    />
                )}
            </section>

            {selectedTask && (
                <TaskDetails
                    task={selectedTask}
                    canUpdateStatus={canUpdateStatus}
                    busy={updatingTaskId === selectedTask.id}
                    error={error}
                    onStatusChange={(id, status) => void handleStatusChange(id, status)}
                    onClose={() => setSelectedTaskId(null)}
                />
            )}

            {isCreateModalOpen && (
                <Dialog
                    label="Create task"
                    onClose={() => setIsCreateModalOpen(false)}
                    className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-xl rounded-(--radius) border"
                >
                    <CreateTaskForm
                        projects={projects}
                        members={members}
                        onCreated={handleTaskCreated}
                        onCancel={() => setIsCreateModalOpen(false)}
                    />
                </Dialog>
            )}
        </div>
    );
}