// apps/web/src/app/[slug]/departments/page.tsx
import { Suspense } from "react";

import DepartmentSkeleton from "@/components/department/department-skeleton";
import { DepartmentByRole } from "@/components/department/department-role";
export default function DepartmentPage() {
  return (
    <Suspense fallback={<DepartmentSkeleton />}>
      <DepartmentByRole />
    </Suspense>
  );
}


