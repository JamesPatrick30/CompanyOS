
'use client';

import { useEffect, useState } from 'react';
import { X, Building2, Loader2 } from 'lucide-react';

type DialogMode = 'create' | 'rename';

interface DepartmentFormDialogProps {
  open: boolean;
  mode: DialogMode;
  initialName: string;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (name: string) => Promise<void>;
}

export function DepartmentFormDialog({
  open,
  mode,
  initialName,
  submitting,
  onClose,
  onSubmit,
}: DepartmentFormDialogProps) {
  const [name, setName] = useState(initialName);

  useEffect(() => {
    if (open) {
      setName(initialName);
    }
  }, [open, initialName]);

  if (!open) return null;

  const isCreate = mode === 'create';
  const trimmedName = name.trim();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!trimmedName || submitting) return;

    await onSubmit(trimmedName);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="department-dialog-title"
        className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 shadow-[var(--shadow-lg)]"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--accent-foreground)]">
              <Building2 size={21} />
            </div>

            <div>
              <h2
                id="department-dialog-title"
                className="text-lg font-semibold text-[var(--foreground)]"
              >
                {isCreate ? 'Create department' : 'Rename department'}
              </h2>

              <p className="text-sm text-[var(--muted-foreground)]">
                {isCreate
                  ? 'Add a new department to your organization.'
                  : 'Update your department name.'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={submitting}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="department-name"
              className="text-sm font-medium text-[var(--foreground)]"
            >
              Department name
            </label>

            <input
              id="department-name"
              autoFocus
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Engineering"
              disabled={submitting}
              className="h-11 w-full rounded-lg border border-[var(--input)] bg-[var(--background)] px-3 text-sm text-[var(--foreground)] outline-none placeholder:text-[var(--muted-foreground)] focus:border-[var(--ring)] focus:ring-2 focus:ring-[var(--ring)]/20 disabled:opacity-50"
            />

            <p className="text-xs text-[var(--muted-foreground)]">
              Choose a clear name that represents this department.
            </p>
          </div>

          <div className="flex justify-end gap-3 border-t border-[var(--border)] pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="h-10 rounded-lg border border-[var(--border)] px-4 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--muted)]"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={!trimmedName || submitting}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-4 text-sm font-semibold text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting && <Loader2 size={16} className="animate-spin" />}

              {submitting
                ? 'Saving...'
                : isCreate
                  ? 'Create department'
                  : 'Save changes'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
