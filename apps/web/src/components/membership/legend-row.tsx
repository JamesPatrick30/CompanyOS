import { formatNumber } from "@/lib/format";

export function LegendRow({
  label,
  value,
  color,
}: {
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="flex items-center gap-2 text-[var(--muted-foreground)]">
        <span
          aria-hidden
          className="size-2 rounded-full"
          style={{ backgroundColor: color }}
        />
        {label}
      </span>
      <span className="font-medium tabular-nums text-[var(--foreground)]">
        {formatNumber(value)}
      </span>
    </div>
  );
}
