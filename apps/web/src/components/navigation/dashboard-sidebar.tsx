
'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  Menu,
  X,
  Building2,
  LayoutDashboard,
  Users,
  BriefcaseBusiness,
  ClipboardList,
  CalendarDays,
  Settings,
} from 'lucide-react';

import type { DashboardSidebarProps } from './navigation.types';

const iconMap = {
  'layout-dashboard': LayoutDashboard,
  'building-2': Building2,
  users: Users,
  'briefcase-business': BriefcaseBusiness,
  'clipboard-list': ClipboardList,
  'calendar-days': CalendarDays,
  settings: Settings,
} as const;

// Public component: safe to reuse in layouts.
export function DashboardSidebar(props: DashboardSidebarProps) {
  return (
    <Suspense
      fallback={
        <aside className="hidden w-64 shrink-0 border-r border-[var(--border)] bg-[var(--sidebar)] lg:block" />
      }
    >
      <DashboardSidebarContent {...props} />
    </Suspense>
  );
}

// Internal component: contains URL-dependent logic.
function DashboardSidebarContent({
  organizationName,
  groups,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const sidebarContent = (
    <>
      {/* Organization */}
      <div className="flex h-16 items-center gap-3 border-b border-[var(--border)] px-5">
        <div className="flex size-9 items-center justify-center rounded-xl bg-[var(--primary)] text-white">
          <Building2 size={19} />
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[var(--foreground)]">
            CompanyOS
          </p>
          <p className="truncate text-xs text-[var(--muted-foreground)]">
            {organizationName}
          </p>
        </div>

        <button
          onClick={() => setMobileOpen(false)}
          className="ml-auto rounded-lg p-2 text-[var(--muted-foreground)] hover:bg-[var(--muted)] lg:hidden"
          aria-label="Close navigation"
        >
          <X size={19} />
        </button>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Main navigation"
        className="flex-1 space-y-7 overflow-y-auto px-3 py-6"
      >
        {groups.map((group, groupIndex) => (
          <div key={group.label ?? groupIndex}>
            {group.label && (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                {group.label}
              </p>
            )}

            <div className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(item.href, item.exact);

                const Icon =
                  iconMap[item.icon as keyof typeof iconMap] ??
                  LayoutDashboard;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={`
                      flex items-center gap-3 rounded-lg px-3 py-2.5
                      text-sm font-medium transition-colors duration-150
                      ${
                        active
                          ? 'bg-[var(--accent)] text-[var(--accent-foreground)]'
                          : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]'
                      }
                    `}
                  >
                    <Icon size={18} strokeWidth={1.8} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-[var(--border)] p-4">
        <p className="text-xs text-[var(--muted-foreground)]">
          CompanyOS Workspace
        </p>
      </div>
    </>
  );

  return (
    <>
      {/* Mobile menu button */}
      <div className="fixed left-4 top-3 z-40 lg:hidden">
        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
          aria-expanded={mobileOpen}
          className="rounded-lg border border-[var(--border)] bg-[var(--card)] p-2.5 text-[var(--foreground)] shadow-sm"
        >
          <Menu size={20} />
        </button>
      </div>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <button
          aria-label="Close navigation backdrop"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-64 flex-col
          border-r border-[var(--border)]
          bg-[var(--sidebar)]
          transition-transform duration-200
          lg:sticky lg:top-0 lg:z-30
          lg:h-screen lg:translate-x-0
          ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }
        `}
      >
        {sidebarContent}
      </aside>
    </>
  );
}
