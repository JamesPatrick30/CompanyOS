import { toLabel } from "@/lib/format";

type Tone = "success" | "warning" | "danger" | "neutral";

const STATUS_TONE: Record<string, Tone> = {
  ACTIVE: "success",
  ACCEPTED: "success",
  PENDING: "warning",
  SUSPENDED: "warning",
  TERMINATED: "danger",
  EXPIRED: "danger",
  INACTIVE: "neutral",
  REVOKED: "neutral",
};

const TONE_CLASSES: Record<Tone, { pill: string; dot: string }> = {
  success: {
    pill: "bg-[var(--success-background)] text-[var(--success)]",
    dot: "bg-[var(--success)]",
  },
  warning: {
    pill: "bg-[var(--warning-background)] text-[var(--warning)]",
    dot: "bg-[var(--warning)]",
  },
  danger: {
    pill: "bg-[var(--destructive-background)] text-[var(--destructive)]",
    dot: "bg-[var(--destructive)]",
  },
  neutral: {
    pill: "bg-[var(--muted)] text-[var(--muted-foreground)]",
    dot: "bg-[var(--muted-foreground)]",
  },
};

export function StatusPill({ status }: { status: string }) {
  const tone = TONE_CLASSES[STATUS_TONE[status] ?? "neutral"];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${tone.pill}`}
    >
      <span aria-hidden className={`size-1.5 rounded-full ${tone.dot}`} />
      {toLabel(status)}
    </span>
  );
}
