import type { TaskListItem } from "@repo/types";

export const STATUS_OPTIONS = [
    { value: "TODO", label: "To do", dot: "bg-(--muted-foreground)" },
    { value: "IN_PROGRESS", label: "In progress", dot: "bg-(--warning)" },
    { value: "IN_REVIEW", label: "In review", dot: "bg-(--info)" },
    { value: "DONE", label: "Completed", dot: "bg-(--success)" },
    { value: "CANCELLED", label: "Cancelled", dot: "bg-(--destructive)" },
];

export const PRIORITY_OPTIONS = [
    { value: "LOW", label: "Low", level: 1, color: "bg-(--muted-foreground)" },
    { value: "MEDIUM", label: "Medium", level: 2, color: "bg-(--info)" },
    { value: "HIGH", label: "High", level: 3, color: "bg-(--warning)" },
    { value: "URGENT", label: "Urgent", level: 4, color: "bg-(--destructive)" },
];

export const controlClass =
    "h-10 rounded-(--radius) border border-(--input) bg-(--card) px-3 text-sm text-(--foreground)";
export const secondaryButton = `${controlClass} font-medium hover:bg-(--muted)`;
export const primaryButton =
    "h-10 rounded-(--radius) bg-(--primary) px-4 text-sm font-medium text-(--primary-foreground) hover:bg-(--primary-hover)";

export function formatDate(date: string | null) {
    if (!date) return "No due date";
    return new Intl.DateTimeFormat("en", {
        month: "short",
        day: "numeric",
        year: "numeric",
    }).format(new Date(date));
}

export function isOverdue(task: TaskListItem) {
    if (!task.dueDate || task.status === "DONE" || task.status === "CANCELLED") {
        return false;
    }
    return new Date(task.dueDate).setHours(0, 0, 0, 0) < new Date().setHours(0, 0, 0, 0);
}

export function Priority({ value }: { value: TaskListItem["priority"] }) {
    const item = PRIORITY_OPTIONS.find(option => option.value === value) ?? PRIORITY_OPTIONS[1];
    return (
        <span className="inline-flex items-center gap-2 text-sm whitespace-nowrap">
            <span aria-hidden="true" className="flex items-end gap-0.5">
                {[1, 2, 3, 4].map(level => (
                    <span
                        key={level}
                        style={{ height: 3 + level * 2 }}
                        className={`w-0.5 rounded-sm ${level <= item.level ? item.color : "bg-(--border)"}`}
                    />
                ))}
            </span>
            {item.label}
        </span>
    );
}

/** Editable select when allowed, otherwise a read-only label. */
export function Status({
    task,
    editable,
    busy,
    onChange,
}: {
    task: TaskListItem;
    editable: boolean;
    busy: boolean;
    onChange: (taskId: string, status: string) => void;
}) {
    const item = STATUS_OPTIONS.find(option => option.value === task.status) ?? STATUS_OPTIONS[0];
    return (
        <span className="inline-flex items-center gap-2 text-sm whitespace-nowrap">
            <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${item.dot}`} />
            {editable ? (
                <select
                    aria-label={`Status of ${task.title}`}
                    value={task.status}
                    disabled={busy}
                    onClick={event => event.stopPropagation()}
                    onChange={event => onChange(task.id, event.target.value)}
                    className="h-9 rounded-(--radius) border border-transparent bg-transparent pr-1 hover:border-(--input) hover:bg-(--card) disabled:opacity-50"
                >
                    {STATUS_OPTIONS.map(option => (
                        <option key={option.value} value={option.value} className="bg-(--popover)">
                            {option.label}
                        </option>
                    ))}
                </select>
            ) : (
                item.label
            )}
        </span>
    );
}

export function Assignee({ name }: { name?: string }) {
    if (!name) return <span className="text-sm text-(--muted-foreground)">Unassigned</span>;
    return (
        <span className="inline-flex items-center gap-2 text-sm">
            <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-full bg-(--secondary) text-xs font-semibold text-(--secondary-foreground)">
                {name.charAt(0).toUpperCase()}
            </span>
            {name}
        </span>
    );
}

export function DueDate({ task }: { task: TaskListItem }) {
    const overdue = isOverdue(task);
    return (
        <span className={`text-sm whitespace-nowrap ${overdue ? "font-medium text-(--destructive)" : ""} ${!task.dueDate ? "text-(--muted-foreground)" : ""}`}>
            {formatDate(task.dueDate)}
            {overdue && " · Overdue"}
        </span>
    );
}