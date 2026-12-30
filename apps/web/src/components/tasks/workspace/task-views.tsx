"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { TaskListItem } from "@repo/types";
import { Assignee, DueDate, Priority, Status, formatDate } from "./task-ui";

type ListProps = {
    tasks: TaskListItem[];
    showProject: boolean;
    showAssignee: boolean;
    canUpdateStatus: boolean;
    updatingTaskId: string | null;
    onSelect: (taskId: string) => void;
    onStatusChange: (taskId: string, status: string) => void;
};

export function TaskList({
    tasks,
    showProject,
    showAssignee,
    canUpdateStatus,
    updatingTaskId,
    onSelect,
    onStatusChange,
}: ListProps) {
    const title = (task: TaskListItem) => (
        <button
            type="button"
            onClick={event => {
                event.stopPropagation();
                onSelect(task.id);
            }}
            className="block max-w-full truncate text-left text-sm font-medium hover:text-(--primary)"
        >
            {task.title}
        </button>
    );
    const status = (task: TaskListItem) => (
        <Status task={task} editable={canUpdateStatus} busy={updatingTaskId === task.id} onChange={onStatusChange} />
    );

    return (
        <>
            <ul className="divide-y divide-(--border) md:hidden">
                {tasks.map(task => (
                    <li key={task.id} className="space-y-2 p-4">
                        {title(task)}
                        <p className="text-xs text-(--muted-foreground)">
                            {[
                                showProject && (task.project?.name ?? "No project"),
                                showAssignee && (task.assignee?.name ?? "Unassigned"),
                            ].filter(Boolean).join(" · ")}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            {status(task)}
                            <Priority value={task.priority} />
                            <DueDate task={task} />
                        </div>
                    </li>
                ))}
            </ul>

            <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[760px] text-left">
                    <thead className="border-b border-(--border) bg-(--muted)">
                        <tr className="text-xs text-(--foreground)">
                            {["Task", showProject && "Project", showAssignee && "Assignee", "Status", "Priority", "Due date"]
                                .filter(Boolean)
                                .map(heading => (
                                    <th key={String(heading)} scope="col" className="px-4 py-2.5 font-medium">
                                        {heading}
                                    </th>
                                ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-(--border)">
                        {tasks.map(task => (
                            <tr key={task.id} onClick={() => onSelect(task.id)} className="cursor-pointer hover:bg-(--muted)">
                                <td className="w-full max-w-0 px-4 py-3">
                                    {title(task)}
                                    {task.description && (
                                        <p className="truncate text-xs text-(--muted-foreground)">{task.description}</p>
                                    )}
                                </td>
                                {showProject && (
                                    <td className="px-4 py-3 text-sm whitespace-nowrap">
                                        {task.project?.name ?? <span className="text-(--muted-foreground)">No project</span>}
                                    </td>
                                )}
                                {showAssignee && (
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <Assignee name={task.assignee?.name} />
                                    </td>
                                )}
                                <td className="px-4 py-3">{status(task)}</td>
                                <td className="px-4 py-3"><Priority value={task.priority} /></td>
                                <td className="px-4 py-3"><DueDate task={task} /></td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}

/** Native modal dialog: focus trap, Escape to close, focus restore. */
export function Dialog({
    label,
    onClose,
    className,
    children,
}: {
    label: string;
    onClose: () => void;
    className: string;
    children: ReactNode;
}) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = ref.current;
        if (dialog && !dialog.open) dialog.showModal();
        return () => dialog?.close();
    }, []);

    return (
        <dialog
            ref={ref}
            aria-label={label}
            onCancel={event => {
                event.preventDefault();
                onClose();
            }}
            onClick={event => {
                if (event.target === event.currentTarget) onClose();
            }}
            className={`border-(--border) bg-(--card) p-0 text-(--foreground) shadow-(--shadow-lg) backdrop:bg-black/40 ${className}`}
        >
            {children}
        </dialog>
    );
}

export function TaskDetails({
    task,
    canUpdateStatus,
    busy,
    error,
    onStatusChange,
    onClose,
}: {
    task: TaskListItem;
    canUpdateStatus: boolean;
    busy: boolean;
    error: string | null;
    onStatusChange: (taskId: string, status: string) => void;
    onClose: () => void;
}) {
    const rows: [string, ReactNode][] = [
        ["Status", <Status key="s" task={task} editable={canUpdateStatus} busy={busy} onChange={onStatusChange} />],
        ["Priority", <Priority key="p" value={task.priority} />],
        ["Assignee", <Assignee key="a" name={task.assignee?.name} />],
        ["Due date", <DueDate key="d" task={task} />],
        ["Project", task.project?.name ?? "No project"],
        ["Created by", task.createdBy?.name ?? "Unknown"],
        ["Created", formatDate(task.createdAt)],
    ];

    return (
        <Dialog label="Task details" onClose={onClose} className="my-0 mr-0 ml-auto h-dvh max-h-none w-full max-w-md border-l">
            <header className="flex items-start justify-between gap-4 border-b border-(--border) px-5 py-4">
                <h2 className="text-lg font-semibold break-words">{task.title}</h2>
                <button type="button" onClick={onClose} aria-label="Close task details" className="size-10 shrink-0 rounded-(--radius) hover:bg-(--muted)">
                    ✕
                </button>
            </header>
            <div className="space-y-6 p-5">
                {error && (
                    <p role="alert" className="rounded-(--radius) bg-(--destructive-background) p-3 text-sm">{error}</p>
                )}
                <dl className="space-y-1">
                    {rows.map(([name, value]) => (
                        <div key={name} className="grid min-h-9 grid-cols-[7rem_1fr] items-center text-sm">
                            <dt className="text-(--muted-foreground)">{name}</dt>
                            <dd>{value}</dd>
                        </div>
                    ))}
                </dl>
                <section className="border-t border-(--border) pt-5">
                    <h3 className="text-sm font-semibold">Description</h3>
                    <p className="mt-2 text-sm leading-6 break-words whitespace-pre-wrap">
                        {task.description || "No description provided."}
                    </p>
                </section>
            </div>
        </Dialog>
    );
}