"use client";

import { useRef } from "react";
import type { GetDepartmentResponse } from "@repo/types";
import { Modal } from "@/components/department/modal";

type Props = {
  department: GetDepartmentResponse | null;
  onClose: () => void;
  onConfirm: () => void;
};

/** Confirms deactivation only. Activating is instant and reversible. */
export function DepartmentStatusDialog({
  department,
  onClose,
  onConfirm,
}: Props) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  return (
    <Modal
      open={department !== null}
      onClose={onClose}
      role="alertdialog"
      labelledBy="status-dialog-title"
      describedBy="status-dialog-description"
      initialFocusRef={cancelRef}
    >
      <h2
        id="status-dialog-title"
        className="text-xl font-semibold tracking-tight text-[var(--foreground)]"
      >
        Deactivate {department?.name}?
      </h2>
      <p
        id="status-dialog-description"
        className="mt-2 text-sm leading-relaxed text-[var(--muted-foreground)]"
      >
        It will be hidden from new assignments. Existing members, roles and
        history are kept, and you can activate it again at any time.
      </p>

      <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          ref={cancelRef}
          onClick={onClose}
          className="h-11 rounded-xl border border-[var(--border)] px-5 text-sm font-medium text-[var(--foreground)] hover:bg-[var(--muted)]"
        >
          Keep active
        </button>
        <button
          onClick={onConfirm}
          className="h-11 rounded-xl bg-[var(--destructive)] px-6 text-sm font-semibold text-white transition-opacity hover:opacity-90 motion-reduce:transition-none"
        >
          Deactivate
        </button>
      </div>
    </Modal>
  );
}
