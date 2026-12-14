import type { GetDepartmentResponse } from "@repo/types";
import { Loader2, Pencil } from "lucide-react";

type Department = GetDepartmentResponse;

type Props = {
  departments: Department[];
  query: string;
  pendingIds: ReadonlySet<Department["id"]>;
  onRename: (department: Department) => void;
  onToggleStatus: (department: Department) => void;
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Highlight({ text, term }: { text: string; term: string }) {
  const needle = term.trim();
  if (!needle) return <>{text}</>;

  const parts = text.split(new RegExp(`(${escapeRegExp(needle)})`, "gi"));

  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === needle.toLowerCase() ? (
          <mark
            key={i}
            className="rounded bg-[color-mix(in_srgb,var(--primary)_18%,transparent)] px-0.5 text-inherit"
          >
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

function StatusSwitch({
  name,
  active,
  pending,
  onToggle,
}: {
  name: string;
  active: boolean;
  pending: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      aria-label={`${name} is active`}
      disabled={pending}
      onClick={onToggle}
      className="-m-2 grid size-11 shrink-0 place-items-center rounded-full disabled:cursor-wait"
    >
      <span
        className={`relative h-6 w-10 rounded-full transition-colors motion-reduce:transition-none ${
          active ? "bg-[var(--success)]" : "bg-[var(--muted-foreground)]/40"
        } ${pending ? "opacity-60" : ""}`}
      >
        <span
          className={`absolute left-0.5 top-0.5 grid size-5 place-items-center rounded-full bg-white shadow-[var(--shadow-sm)] transition-transform duration-200 motion-reduce:transition-none ${
            active ? "translate-x-4" : "translate-x-0"
          }`}
        >
          {pending && (
            <Loader2 className="size-3 animate-spin text-[var(--muted-foreground)]" />
          )}
        </span>
      </span>
    </button>
  );
}

export function DepartmentGrid({
  departments,
  query,
  pendingIds,
  onRename,
  onToggleStatus,
}: Props) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {departments.map((department) => {
        const active = department.isActive;

        return (
          <li
            key={department.id}
            className={`flex flex-col gap-6 rounded-2xl border p-5 transition-colors motion-reduce:transition-none ${
              active
                ? "border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)] hover:border-[color-mix(in_srgb,var(--primary)_40%,var(--border))]"
                : "border-dashed border-[var(--border)] bg-transparent"
            }`}
          >
            <div className="flex items-start justify-between">
              <div
                aria-hidden
                className={`grid size-12 place-items-center rounded-xl text-base font-semibold transition-colors motion-reduce:transition-none ${
                  active
                    ? "bg-[color-mix(in_srgb,var(--primary)_12%,transparent)] text-[var(--primary)]"
                    : "bg-[var(--muted)] text-[var(--muted-foreground)]"
                }`}
              >
                {initials(department.name)}
              </div>

              <StatusSwitch
                name={department.name}
                active={active}
                pending={pendingIds.has(department.id)}
                onToggle={() => onToggleStatus(department)}
              />
            </div>

            <div className="min-w-0 space-y-1">
              <h2
                title={department.name}
                className={`truncate text-lg font-semibold tracking-tight ${
                  active
                    ? "text-[var(--foreground)]"
                    : "text-[var(--muted-foreground)]"
                }`}
              >
                <Highlight text={department.name} term={query} />
              </h2>
              <p className="text-sm text-[var(--muted-foreground)]">
                {active ? "Active" : "Inactive · hidden from new assignments"}
              </p>
            </div>

            <button
              onClick={() => onRename(department)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--border)] text-sm font-medium text-[var(--foreground)] transition-colors hover:bg-[var(--muted)] motion-reduce:transition-none"
            >
              <Pencil className="size-3.5" aria-hidden />
              Rename
            </button>
          </li>
        );
      })}
    </ul>
  );
}
