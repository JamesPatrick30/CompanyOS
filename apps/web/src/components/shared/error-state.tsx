"use client";

import { AlertCircle } from "lucide-react";

export function ErrorState({
  message,
  onRetry,
  compact = false,
}: {
  message: string;
  onRetry: () => void;
  compact?: boolean;
}) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center gap-3 text-center ${
        compact ? "py-8" : "py-16"
      }`}
    >
      <div className="flex size-11 items-center justify-center rounded-full bg-[var(--destructive-background)] text-[var(--destructive)]">
        <AlertCircle className="size-5" aria-hidden />
      </div>
      <div>
        <p className="text-sm font-medium text-[var(--foreground)]">
          {message}
        </p>
        <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">
          Check your connection and try again.
        </p>
      </div>
      <button
        type="button"
        onClick={onRetry}
        className="mt-1 inline-flex h-10 items-center rounded-full bg-[var(--primary)] px-5 text-sm font-medium text-[var(--primary-foreground)] hover:bg-[var(--primary-hover)]"
      >
        Try again
      </button>
    </div>
  );
}
