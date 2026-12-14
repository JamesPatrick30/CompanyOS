import { Inbox } from "lucide-react";

export function EmptyState({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center">
      <div className="flex size-11 items-center justify-center rounded-full bg-[var(--muted)] text-[var(--muted-foreground)]">
        <Inbox className="size-5" aria-hidden />
      </div>
      <div>
        <p className="text-sm font-medium text-[var(--foreground)]">{title}</p>
        <p className="mt-1 text-[13px] text-[var(--muted-foreground)]">
          {hint}
        </p>
      </div>
    </div>
  );
}
