"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";

type Tone = "success" | "error";
type ToastState = { id: number; message: string; tone: Tone } | null;

export function useToast() {
  const [toast, setToast] = useState<ToastState>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const dismiss = useCallback(() => {
    clearTimeout(timer.current);
    setToast(null);
  }, []);

  const notify = useCallback((message: string, tone: Tone = "success") => {
    clearTimeout(timer.current);
    setToast({ id: Date.now(), message, tone });
    timer.current = setTimeout(() => setToast(null), 4500);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  return { toast, notify, dismiss };
}

export function Toast({
  toast,
  onDismiss,
}: {
  toast: ToastState;
  onDismiss: () => void;
}) {
  if (!toast) return null;

  const isError = toast.tone === "error";
  const Icon = isError ? AlertCircle : CheckCircle2;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
      <div
        key={toast.id}
        role={isError ? "alert" : "status"}
        className="pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl bg-[var(--foreground)] py-2 pl-4 pr-2 text-sm text-[var(--background)] shadow-[var(--shadow-lg)]"
      >
        <Icon
          className={`size-4 shrink-0 ${
            isError ? "text-[var(--destructive)]" : "text-[var(--success)]"
          }`}
          aria-hidden
        />
        <span className="py-1.5">{toast.message}</span>
        <button
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="grid size-10 shrink-0 place-items-center rounded-xl opacity-70 transition-opacity hover:opacity-100"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
