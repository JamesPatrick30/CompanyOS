// apps/web/src/app/[slug]/departments/page.tsx
import { Suspense } from 'react';
import { getMyMembership } from '@/api/membership/membership.server';
import DepartmentMemberPage from '@/components/department/pages/department-member';
import DepartmentManagerPage from '@/components/department/pages/department-maneger';
import DepartmentOwnerPage from '@/components/department/pages/department-owner';
import DepartmentLeadPage from '@/components/department/pages/department-lead';

export default function DepartmentPage() {
  return (
    <Suspense fallback={<DepartmentsSkeleton />}>
      <DepartmentByRole />
    </Suspense>
  );
}

async function DepartmentByRole() {
  const membershipInfo = await getMyMembership();

  switch (membershipInfo.role) {
    case 'OWNER':
      return <DepartmentOwnerPage />;
    case 'MANAGER':
      return <DepartmentManagerPage />;
    case 'LEAD':
      return <DepartmentLeadPage />;
    case 'MEMBER':
      return <DepartmentMemberPage />;
    default:
      return <div>Unknown role</div>;
  }
}

function DepartmentsSkeleton() {
  return (
    <main className="mx-auto w-full max-w-7xl space-y-8 p-6 lg:p-10">
      <div className="h-10 w-48 animate-pulse rounded-lg bg(--muted)" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-40 animate-pulse rounded-xl border border(--border) bg(--muted)"
          />
        ))}
      </div>
    </main>
  );
}