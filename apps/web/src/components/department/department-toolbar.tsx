"use client";

import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";

export type StatusFilter = "all" | "active" | "inactive";

type Props = {
  query: string;
  onQueryChange: (value: string) => void;
  filter: StatusFilter;
  onFilterChange: (value: StatusFilter) => void;
  counts: Record<StatusFilter, number>;
};

const OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

export function DepartmentToolbar({
  query,
  onQueryChange,
  filter,
  onFilterChange,
  counts,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Press "/" anywhere to jump to search (ignored while typing or in a dialog).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing =
        el.tagName === "INPUT" ||
        el.tagName === "TEXTAREA" ||
        el.isContentEditable;

      if (
        e.key !== "/" ||
        typing ||
        e.metaKey ||
        e.ctrlKey ||
        document.querySelector('[aria-modal="true"]')
      )
        return;

      e.preventDefault();
      inputRef.current?.focus();
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:max-w-sm">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[var(--muted-foreground)]"
          aria-hidden
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape" && query) {
              e.stopPropagation();
              onQueryChange("");
            }
          }}
          placeholder="Search departments"
          aria-label="Search departments"
          autoComplete="off"
          className="h-11 w-full rounded-xl border border-[var(--input)] bg-[var(--card)] pl-11 pr-12 text-sm text-[var(--foreground)] shadow-[var(--shadow-sm)] outline-none transition placeholder:text-[var(--muted-foreground)] focus:border-[var(--ring)] focus:ring-4 focus:ring-[color-mix(in_srgb,var(--ring)_18%,transparent)] motion-reduce:transition-none [&::-webkit-search-cancel-button]:hidden"
        />

        {query ? (
          <button
            onClick={() => {
              onQueryChange("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-lg text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
          >
            <X className="size-4" />
          </button>
        ) : (
          <kbd
            aria-hidden
            className="pointer-events-none absolute right-3.5 top-1/2 hidden -translate-y-1/2 rounded-md border border-[var(--border)] bg-[var(--muted)] px-1.5 py-0.5 text-xs text-[var(--muted-foreground)] sm:block"
          >
            /
          </kbd>
        )}
      </div>

      <fieldset className="inline-flex w-full rounded-xl bg-[var(--muted)] p-1 sm:w-auto">
        <legend className="sr-only">Filter by status</legend>

        {OPTIONS.map((option) => (
          <label key={option.value} className="flex-1 sm:flex-none">
            <input
              type="radio"
              name="department-status"
              value={option.value}
              checked={filter === option.value}
              onChange={() => onFilterChange(option.value)}
              className="peer sr-only"
            />
            <span className="flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium text-[var(--muted-foreground)] transition peer-checked:bg-[var(--card)] peer-checked:text-[var(--foreground)] peer-checked:shadow-[var(--shadow-sm)] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-[var(--ring)] hover:text-[var(--foreground)] motion-reduce:transition-none">
              {option.label}
              <span className="text-xs tabular-nums opacity-70">
                {counts[option.value]}
              </span>
            </span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
