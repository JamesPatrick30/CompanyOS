"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Modal } from "@/components/department/modal";

type Props = {
  open: boolean;
  mode: "create" | "rename";
  initialName: string;
  /** Lower-cased names of the other departments, used to block duplicates. */
  existingNames: string[];
  submitting: boolean;
  serverError: string | null;
  onClose: () => void;
  onSubmit: (name: string) => void | Promise<void>;
};

const MAX = 80;

export function DepartmentFormDialog({
  open,
  mode,
  initialName,
  existingNames,
  submitting,
  serverError,
  onClose,
  onSubmit,
}: Props) {
  const [name, setName] = useState(initialName);
  const [touched, setTouched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setName(initialName);
      setTouched(false);
    }
  }, [open, initialName]);

  const isCreate = mode === "create";
  const trimmed = name.trim();

  const fieldError =
    touched && trimmed === ""
      ? "Enter a department name."
      : existingNames.includes(trimmed.toLowerCase())
        ? `“${trimmed}” already exists. Choose a different name.`
        : null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);

    if (trimmed === "" || fieldError || submitting) return;
    if (!isCreate && trimmed === initialName) return onClose();

    void onSubmit(trimmed);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      labelledBy="department-dialog-title"
      initialFocusRef={inputRef}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h2
            id="department-dialog-title"
            className="text-xl font-semibold tracking-tight text-[var(--foreground)]"
          >
            {isCreate ? "New department" : "Rename department"}
          </h2>
          <p className="text-sm text-[var(--muted-foreground)]">
            {isCreate
              ? "Give it a name your team will recognize."
              : "Members and roles stay exactly as they are."}
          </p>
        </div>

        <button
          onClick={onClose}
          aria-label="Close"
          className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-xl text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
        >
          <X className="size-4" />
        </button>
      </div>

      <form className="mt-6 space-y-6" onSubmit={handleSubmit} noValidate>
        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <label
              htmlFor="department-name"
              className="text-sm font-medium text-[var(--foreground)]"
            >
              Department name
            </label>
            {name.length >= MAX - 20 && (
              <span className="text-xs tabular-nums text-[var(--muted-foreground)]">
                {name.length}/{MAX}
              </span>
            )}
          </div>

          <input
            id="department-name"
            ref={inputRef}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => setTouched(true)}
            maxLength={MAX}
            placeholder="e.g. Customer Support"
            aria-invalid={Boolean(fieldError)}
            aria-describedby={fieldError ? "department-name-error" : undefined}
            className={`h-11 w-full rounded-xl border bg-[var(--card)] px-3.5 text-sm text-[var(--foreground)] outline-none transition placeholder:text-[var(--muted-foreground)] focus:ring-4 motion-reduce:transition-none ${
              fieldError
                ? "border-[var(--destructive)] focus:ring-[var(--destructive-background)]"
                : "border-[var(--input)] focus:border-[var(--ring)] focus:ring-[color-mix(in_srgb,var(--ring)_18%,transparent)]"
            }`}
          />

          {fieldError && (
            <p
              id="department-name-error"
              className="text-sm text-[var(--destructive)]"
            >
              {fieldError}
            </p>
          )}
        </div>

        {serverError && (
          <p
            role="alert"
            className="rounded-xl border border-[var(--destructive)] bg-[var(--destructive-background)] px-3.5 py-3 text-sm text-[var(--destructive)]"
          >
            {serverError}
          </p>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="h-11 rounded-xl border border-[var(--border)] px-5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--muted)] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="h-11 rounded-xl bg-[var(--primary)] px-6 text-sm font-semibold text-white transition-colors hover:bg-[var(--primary-hover)] disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none"
          >
            {submitting
              ? "Saving…"
              : isCreate
                ? "Create department"
                : "Save name"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
