import type { ReactNode } from 'react';

/** Base surface used by every card on the page. */
export const CARD_CLASS =
  'rounded-[calc(var(--radius)*1.6)] border border-[var(--border)] bg-[var(--card)] shadow-[var(--shadow-sm)]';

export function SectionCard({
  title,
  description,
  action,
  children,
  className = '',
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`${CARD_CLASS} p-6 ${className}`}>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-[var(--foreground)]">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-[13px] leading-5 text-[var(--muted-foreground)]">
              {description}
            </p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
