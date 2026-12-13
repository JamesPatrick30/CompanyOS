'use client';

import { useEntered } from '@/hooks/use-entered';
import { percentage } from '@/lib/format';

export function Donut({ value, total }: { value: number; total: number }) {
  const entered = useEntered();
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const fraction = total > 0 ? value / total : 0;
  const offset = circumference * (1 - (entered ? fraction : 0));

  return (
    <div className="relative size-32 shrink-0">
      <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="9"
          stroke="var(--muted)"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          stroke="var(--primary)"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-semibold tabular-nums tracking-tight text-[var(--foreground)]">
          {percentage(value, total)}%
        </span>
        <span className="text-xs text-[var(--muted-foreground)]">assigned</span>
      </div>
    </div>
  );
}
