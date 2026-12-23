
import { Suspense } from "react";
import { getMyInfo } from "@/api/user/user.server";
import {WorkspaceProvider} from "./workspace-provider";
import WorkspaceSkeleton from "@/components/skeletons/workspace-skeleton";
import { redirect } from "next/navigation";

async function WorkspaceContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getMyInfo();

  if (!user) {
    redirect("/login");
  }

  return (
    <WorkspaceProvider initialUser={user}>
      {children}
    </WorkspaceProvider>
  );
}

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<WorkspaceSkeleton />}>
      <WorkspaceContent>{children}</WorkspaceContent>
    </Suspense>
  );
}
