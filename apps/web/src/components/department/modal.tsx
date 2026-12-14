"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

type Props = {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  describedBy?: string;
  role?: "dialog" | "alertdialog";
  initialFocusRef?: RefObject<HTMLElement | null>;
  children: ReactNode;
};

/**
 * Accessible modal: focus moves in, is trapped, and returns to the trigger.
 * Escape and backdrop click close it. Background scroll is locked.
 * On mobile it becomes a bottom sheet.
 */
export function Modal({
  open,
  onClose,
  labelledBy,
  describedBy,
  role = "dialog",
  initialFocusRef,
  children,
}: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;

    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const raf = requestAnimationFrame(() => {
      setShown(true);

      const target =
        initialFocusRef?.current ??
        panelRef.current?.querySelector<HTMLElement>(FOCUSABLE);

      target?.focus();
      if (target instanceof HTMLInputElement) target.select();
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (e.key !== "Tab" || !panelRef.current) return;

      const items = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      );
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      setShown(false);
      previous?.focus();
    };
  }, [open, initialFocusRef]);

  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 z-50 grid place-items-end bg-black/45 backdrop-blur-sm transition-opacity duration-150 motion-reduce:transition-none sm:place-items-center sm:p-4 ${
        shown ? "opacity-100" : "opacity-0"
      }`}
      onMouseDown={(e) => e.target === e.currentTarget && onCloseRef.current()}
    >
      <div
        ref={panelRef}
        role={role}
        aria-modal="true"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        className={`w-full rounded-t-3xl border border-[var(--border)] bg-[var(--popover)] p-6 pb-8 shadow-[var(--shadow-lg)] transition duration-200 ease-out motion-reduce:transition-none sm:max-w-md sm:rounded-2xl sm:pb-6 ${
          shown
            ? "translate-y-0 opacity-100 sm:scale-100"
            : "translate-y-3 opacity-0 sm:translate-y-0 sm:scale-95"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
