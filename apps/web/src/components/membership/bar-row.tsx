"use client";

import { useEntered } from "@/hooks/use-entered";
import { formatNumber, percentage } from "@/lib/format";

export function BarRow({
  label,
  value,
  total,
}: {
  label: string;
  value: number;
  total: number;
}) {
  const entered = useEntered();
  const percent = total > 0 ? (value / total) * 100 : 0;

  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between text-sm">
        <span className="font-medium text-[var(--foreground)]">{label}</span>
        <span className="tabular-nums text-[var(--muted-foreground)]">
          <span className="font-medium text-[var(--foreground)]">
            {formatNumber(value)}
          </span>
          <span className="ml-2">{percentage(value, total)}%</span>
        </span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-[var(--muted)]">
        <div
          className="h-full rounded-full bg-[var(--primary)] transition-[width] duration-700 ease-out"
          style={{ width: entered ? `${percent}%` : "0%" }}
        />
      </div>
    </div>
  );
}
