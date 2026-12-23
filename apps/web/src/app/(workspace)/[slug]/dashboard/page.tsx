import { Suspense } from "react";
import { DashboardByRole } from "@/components/dashboard/dashboard-role";
import DashboardSkeleton from "@/components/dashboard/dashboard-skeleton";
interface DashboardPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function DashboardPage({ params }: DashboardPageProps) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardByRole />
    </Suspense>
  );
}
