"use client";

import type { TaskListItem } from "@repo/types";
import { DueDate, PRIORITY_OPTIONS, STATUS_OPTIONS, Status } from "./task-ui";

type TaskBoardProps = {
    tasks: TaskListItem[];
    showProject: boolean;
    showAssignee: boolean;
    canUpdateStatus: boolean;
    updatingTaskId: string | null;
    onSelect: (taskId: string) => void;
    onStatusChange: (taskId: string, status: string) => void;
    onAddTask?: () => void;
};

const COUNT_STYLES: Record<string, string> = {
    TODO: "bg-(--muted)",
    IN_PROGRESS: "bg-(--warning-background)",
    IN_REVIEW: "bg-(--info-background)",
    DONE: "bg-(--success-background)",
    CANCELLED: "bg-(--destructive-background)",
};

const chip = "inline-flex max-w-full items-center gap-1.5 rounded-full border border-(--border) bg-(--card) px-2.5 py-0.5 text-xs font-medium";

export function TaskBoard({
    tasks,
    showProject,
    showAssignee,
    canUpdateStatus,
    updatingTaskId,
    onSelect,
    onStatusChange,
    onAddTask,
}: TaskBoardProps) {
    // The Cancelled column only appears when it has something in it.
    const columns = STATUS_OPTIONS.filter(
        status => status.value !== "CANCELLED" || tasks.some(task => task.status === "CANCELLED")
    );

    console.log("Tasks in TaskBoard:", tasks);
    return (
        <div className="flex items-start gap-4 overflow-x-auto p-4 h-full">
            {columns.map(column => {
                const items = tasks.filter(task => task.status === column.value);

                return (
                    <section key={column.value} aria-label={column.label} className="w-72 shrink-0 space-y-2 xl:w-auto xl:min-w-60 xl:flex-1">
                        <h2 className="flex h-11 items-center gap-2 rounded-(--radius) border border-(--border) bg-(--muted) px-3 text-sm font-semibold">
                            {column.label}
                            <span className={`flex min-w-6 items-center justify-center rounded-full border border-(--border) px-1.5 text-xs leading-5 tabular-nums ${COUNT_STYLES[column.value]}`}>
                                {items.length}
                            </span>
                        </h2>

                        {/* New tasks start in To do, so only that column offers it. */}
                        {column.value === "TODO" && onAddTask && (
                            <button type="button" onClick={onAddTask} className="h-10 w-full rounded-(--radius) border border-dashed border-(--input) text-sm font-medium hover:bg-(--muted)">
                                Add task +
                            </button>
                        )}

                        {items.length === 0 && (
                            <p className="py-6 text-center text-xs text-(--muted-foreground)">No tasks</p>
                        )}

                        {items.map(task => {
                            const priority = PRIORITY_OPTIONS.find(option => option.value === task.priority);

                            return (
                                <article
                                    key={task.id}
                                    onClick={() => onSelect(task.id)}
                                    className="cursor-pointer space-y-3 rounded-(--radius) border border-(--border) bg-(--muted) p-3 hover:border-(--ring)"
                                >
                                    <div className="flex flex-wrap gap-1.5">
                                        <span className={chip}>
                                            <span aria-hidden="true" className={`size-1.5 rounded-full ${priority?.color}`} />
                                            {priority?.label}
                                        </span>
                                        {showProject && task.project && (
                                            <span className={chip}>
                                                <span className="truncate">{task.project.name}</span>
                                            </span>
                                        )}
                                    </div>

                                    <div>
                                        <h3>
                                            <button
                                                type="button"
                                                onClick={event => {
                                                    event.stopPropagation();
                                                    onSelect(task.id);
                                                }}
                                                className="text-left text-sm font-semibold break-words"
                                            >
                                                {task.title}
                                            </button>
                                        </h3>
                                        {task.description && (
                                            <p className="mt-1 line-clamp-2 text-xs leading-5 text-(--muted-foreground)">{task.description}</p>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between gap-2 border-t border-(--border) pt-3">
                                        <span className="rounded-md border border-(--border) bg-(--card) px-2 py-1">
                                            <DueDate task={task} />
                                        </span>
                                        {showAssignee && task.assignee && (
                                            <span
                                                role="img"
                                                aria-label={`Assigned to ${task.assignee.name}`}
                                                title={task.assignee.name}
                                                className="flex size-7 shrink-0 items-center justify-center rounded-md bg-(--primary) text-xs font-semibold text-(--primary-foreground)"
                                            >
                                                {task.assignee.name.charAt(0).toUpperCase()}
                                            </span>
                                        )}
                                    </div>

                                    {canUpdateStatus && (
                                        <div onClick={event => event.stopPropagation()}>
                                            <Status task={task} editable busy={updatingTaskId === task.id} onChange={onStatusChange} />
                                        </div>
                                    )}
                                </article>
                            );
                        })}
                    </section>
                );
            })}
        </div>
    );
}