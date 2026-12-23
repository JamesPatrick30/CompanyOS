
import { Suspense } from "react";
import WorkspaceAuth from "./workspace-auth";
import WorkspaceSkeleton from "@/components/skeletons/workspace-skeleton";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<WorkspaceSkeleton />}>
      <WorkspaceAuth>{children}</WorkspaceAuth>
    </Suspense>
  );
}
