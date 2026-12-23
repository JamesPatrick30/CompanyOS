
import { Suspense } from "react";

import MembershipSkeleton from "@/components/membership/membership-skeleton";
import { MembershipByRole } from "@/components/membership/membership-role";
export default async function MembershipPage() {
  return (
    <Suspense fallback={<MembershipSkeleton />}>
      <MembershipByRole />
    </Suspense>
  );
}
