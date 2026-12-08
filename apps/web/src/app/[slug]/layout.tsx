import { Suspense } from 'react';
import type { ReactNode } from 'react';

import { getDashboardNavigation } from '@/components/navigation/dashboard-navigation';
import { DashboardSidebar } from '@/components/navigation/dashboard-sidebar';

interface OrganizationLayoutProps {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}

export default function OrganizationLayout({
  children,
  params,
}: OrganizationLayoutProps) {
  return (
    <Suspense fallback={<div>Loading workspace...</div>}>
      <OrganizationLayoutContent params={params}>
        {children}
      </OrganizationLayoutContent>
    </Suspense>
  );
}

async function OrganizationLayoutContent({
  children,
  params,
}: OrganizationLayoutProps) {
  const { slug } = await params;

  // Replace these with your actual organization data.
  const organizationName = 'CompanyOS';

  const groups = getDashboardNavigation(slug);

  return (
    <div className="flex min-h-screen">
      <DashboardSidebar
        organizationName={organizationName}
        groups={groups}
      />

      <main className="min-w-0 flex-1">
        {children}
      </main>
    </div>
  );
}